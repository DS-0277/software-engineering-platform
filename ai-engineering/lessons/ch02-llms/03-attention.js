(function () {
  var sm = `function softmax(xs) {
  const m = Math.max(...xs);
  const ex = xs.map((x) => Math.exp(x - m));   // subtract the max so big numbers do not overflow
  const sum = ex.reduce((a, b) => a + b, 0);
  return ex.map((x) => x / sum);
}
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);`;

  window.LESSONS.push({
    id: 'attention',
    title: 'Attention and the Transformer',
    summary: 'How a model lets every token look at the others to work out what it means in context. Queries, keys and values, the attention calculation, causal masking and next-token prediction, multi-head attention, transformer blocks and layers, and why attention makes long prompts expensive.',
    sections: [
      {
        heading: 'Words need context',
        html: `
          <p>Read this sentence: <i>"The trophy did not fit in the suitcase because <b>it</b> was too big."</i> What does "it" refer to? The trophy. Change one word: <i>"…because <b>it</b> was too small."</i> Now "it" is the suitcase. To understand a single word, you had to look at other words in the sentence and decide which ones matter.</p>
          <p>That is exactly what <b>attention</b> does. Introduced in the 2017 paper that defined the <b>transformer</b> architecture, attention lets every token gather information from the other tokens, weighted by how relevant each one is. Almost every modern language model is a transformer: a tall stack of layers, each built around attention.</p>`
      },
      {
        heading: 'Queries, keys and values',
        html: `
          <p>Inside an attention layer, each token's vector is turned into three new vectors, by multiplying it with three learned matrices:</p>
          <ul>
            <li>a <b>query</b>: "what am I looking for?"</li>
            <li>a <b>key</b>: "what do I contain?"</li>
            <li>a <b>value</b>: "what information do I pass on if someone attends to me?"</li>
          </ul>
          <p>A helpful picture is a library. Your query is the question you bring. Every book has a label on its spine (its key). You compare your question with every label, decide how relevant each book is, and then read mostly from the relevant books (their values). Attention does this for every token, against every other token, all at once.</p>
          <p>Click a word in the heat map below to make it the query, and see how much it attends to each other word.</p>`
      },
      {
        heading: 'The calculation',
        html: `
          <p>For one token (the query), attention takes four steps:</p>
          <ol>
            <li><b>Score:</b> compute the dot product of the query with every key. A high score means "relevant".</li>
            <li><b>Scale:</b> divide the scores by the square root of the vector size, which keeps them from growing too large.</li>
            <li><b>Softmax:</b> turn the scores into <b>weights</b> that are all positive and add up to 1 (a probability distribution over the other tokens).</li>
            <li><b>Mix:</b> the output is the weighted sum of all the value vectors.</li>
          </ol>
          <p>The output is a new vector for the query token that blends in information from the tokens it found relevant. "it" ends up carrying information about "trophy". Here is the whole thing with tiny 2-number vectors:</p>`,
        examples: [
          {
            code: sm + `

const words  = ['the', 'trophy', 'was', 'big'];
const keys   = [[0.1, 0.0], [0.9, 0.8], [0.0, 0.2], [0.6, 0.9]];
const values = [[0, 0], [1, 0], [0, 0], [0, 1]];
const query  = [1.0, 1.0];                   // the query of the word "it"

const scores  = keys.map((k) => dot(query, k) / Math.sqrt(query.length));
const weights = softmax(scores);
const output  = values[0].map((_, d) => weights.reduce((s, w, i) => s + w * values[i][d], 0));

words.forEach((w, i) => console.log(w.padEnd(7), 'weight', weights[i].toFixed(2)));
console.log('output vector:', output.map((x) => x.toFixed(2)));`
          }
        ]
      },
      {
        heading: 'Looking only backwards',
        html: `
          <p>Language models are trained to <b>predict the next token</b>. Given "The cat sat on the", predict "mat". To make that a fair test during training, a token must not be able to see the tokens after it, or it could simply copy the answer. So these models use <b>causal masking</b>: before the softmax, scores for all later tokens are set to minus infinity, which makes their weights exactly 0. Each token attends only to itself and the tokens before it.</p>
          <p>This is why such models are called <b>autoregressive</b> or "decoder-only": they read left to right and generate one token at a time, feeding each new token back in as input for the next step. Everything a chat model does, from answering questions to writing code, is this one operation repeated: given everything so far, what token comes next?</p>`
      },
      {
        heading: 'Heads, blocks and layers',
        html: `
          <p>One attention calculation can only look for one kind of relationship at a time. So each layer runs several in parallel, called <b>attention heads</b>: one head might link pronouns to nouns, another track which words are inside quotation marks, another follow the subject of a sentence. Their outputs are combined.</p>
          <p>A <b>transformer block</b> is:</p>
          <ol>
            <li><b>Multi-head attention</b>: tokens exchange information.</li>
            <li><b>A feed-forward network</b> (also called an MLP): each token's vector is processed on its own, through a large learned function. Much of the model's stored knowledge is thought to live in these layers.</li>
            <li><b>Residual connections and normalisation</b> around both, which add each step's result to its input (so information is refined, not replaced) and keep the numbers stable.</li>
          </ol>
          <p>A model stacks dozens of these blocks: small models have 20 to 30, large ones 80 or more. Early layers tend to handle grammar and local patterns; later layers more abstract meaning. At the top, the final vector of the last token is turned into a score for every token in the vocabulary: the prediction for the next token (the next lesson but one). Step through the scene to follow a token up the stack.</p>`
      },
      {
        heading: 'Why long prompts are expensive',
        html: `
          <p>Attention compares every token with every earlier token. With <i>n</i> tokens that is about <i>n</i>² comparisons: double the prompt and attention does four times the work. Providers use many clever tricks to make this cheaper, but some practical consequences remain:</p>
          <ul>
            <li><b>Long prompts cost time</b> before the first token appears, and money on every call.</li>
            <li>During generation, the model keeps the keys and values of all previous tokens in memory (the <b>KV cache</b>), so it does not recompute them for each new token. Long contexts need a lot of this memory, which is one reason long-context requests can cost more.</li>
            <li><b>Prompt caching</b> (Chapter 4) reuses the KV cache of a repeated prompt prefix across requests, which is why cached input is so much cheaper.</li>
            <li>Attention is spread across everything in the context. Burying the important sentence in 50 pages of irrelevant text can make the model miss it (Lesson 2.6).</li>
          </ul>`,
        tip: 'You never implement attention as an AI engineer. You need its consequences: context costs grow quickly, and what you put in the prompt competes for the model\'s attention.'
      }
    ],
    mistakes: [
      'Thinking the model reads the prompt like a person, start to finish once. Every token attends to all earlier tokens in every layer.',
      'Assuming more context is always better: irrelevant text dilutes attention and costs money.',
      'Believing a model "looks ahead". Generation is strictly one token at a time, left to right.',
      'Confusing the KV cache (inside one request) with response caching (reusing whole answers).',
      'Treating attention weights as a full explanation of why a model answered something: they are one clue among many.'
    ],
    recap: [
      'Attention lets each token gather information from other tokens, weighted by relevance.',
      'Each token gets a query, a key and a value; scores = query · key, softmax gives weights, output = weighted sum of values.',
      'Causal masking stops tokens from seeing later tokens; models predict the next token, one at a time.',
      'A transformer block is multi-head attention plus a feed-forward network, with residual connections; models stack dozens.',
      'Attention work grows roughly with the square of context length, which is why long prompts cost more.'
    ],
    exercises: [
      {
        id: 'att-order',
        kind: 'scenario',
        type: 'order',
        title: 'The attention steps',
        instructions: '<p>Put the steps of computing attention for one token in order.</p>',
        items: ['Turn every token vector into a query, a key and a value', 'Score the query against every (earlier) key with a dot product', 'Scale the scores and mask out later tokens', 'Apply softmax to turn scores into weights that add up to 1', 'Add up the value vectors, each multiplied by its weight'],
        hint: 'Scores before weights, weights before the mix.'
      },
      {
        id: 'att-cost',
        kind: 'estimate',
        title: 'Double the prompt',
        instructions: '<p>Attention compares every token with every other token, about n² comparisons. A prompt grows from 10,000 to 40,000 tokens. Roughly how many times more attention work is that?</p>',
        answer: 16,
        range: [15, 17],
        unit: 'times',
        steps: '4 times the tokens → 4² = <b>16 times</b> the comparisons. (Real systems are optimised, but long contexts still cost much more than short ones.)',
        hint: 'Square the ratio.'
      },
      {
        id: 'att-calc',
        title: 'Attention for one token',
        instructions: `<p><code>softmax</code> and <code>dot</code> are given. Write <code>attend(query, keys, values, position)</code> for the token at index <code>position</code>:</p>
          <ul>
            <li>score = <code>dot(query, key) / Math.sqrt(query.length)</code> for each key at index <b>≤ position</b> (causal mask: later keys are ignored),</li>
            <li>weights = softmax of those scores,</li>
            <li>return <code>{ weights, output }</code> where <code>output</code> is the weighted sum of the matching values. <code>weights</code> only has entries for positions 0 to <code>position</code>.</li>
          </ul>`,
        starter: sm + `

function attend(query, keys, values, position) {
}

const keys = [[1, 0], [0, 1], [1, 1]];
const values = [[10, 0], [0, 10], [5, 5]];
console.log(attend([2, 0], keys, values, 1));`,
        solution: sm + `

function attend(query, keys, values, position) {
  const seen = keys.slice(0, position + 1);
  const scores = seen.map((k) => dot(query, k) / Math.sqrt(query.length));
  const weights = softmax(scores);
  const output = values[0].map((_, d) => weights.reduce((s, w, i) => s + w * values[i][d], 0));
  return { weights, output };
}

const keys = [[1, 0], [0, 1], [1, 1]];
const values = [[10, 0], [0, 10], [5, 5]];
console.log(attend([2, 0], keys, values, 1));`,
        tests: `
          const K = [[1, 0], [0, 1], [1, 1]], V = [[10, 0], [0, 10], [5, 5]];
          const close = (a, b) => Math.abs(a - b) < 1e-6;
          test('the first token only sees itself', () => { const r = attend([1, 1], K, V, 0); assertEqual(r.weights, [1]); assertEqual(r.output, [10, 0]); });
          test('weights add up to 1', () => { const r = attend([2, 0], K, V, 2); assert(close(r.weights.reduce((a, b) => a + b, 0), 1), 'sum should be 1'); });
          test('later tokens are masked', () => assertEqual(attend([0, 5], K, V, 1).weights.length, 2));
          test('equal scores give equal weights', () => { const r = attend([0, 0], K, V, 2); assert(r.weights.every((w) => close(w, 1 / 3)), 'expected 1/3 each'); assert(close(r.output[0], 5) && close(r.output[1], 5), 'expected [5, 5]'); });
          test('a strong match dominates', () => { const r = attend([10, 0], K, V, 1); assert(r.weights[0] > 0.99, 'key 0 should win'); });
        `,
        hint: 'Slice keys to position + 1 first. The output has as many numbers as each value vector.'
      }
    ],
    quiz: [
      { q: 'What problem does attention solve?', options: ['Storing tokens', 'Letting each token use information from other relevant tokens', 'Counting tokens', 'Compressing the prompt'], answer: 1, explain: 'Meaning depends on context.' },
      { q: 'Attention weights for a token are produced by…', options: ['Softmax of query·key scores', 'Random numbers', 'The tokenizer', 'Counting words'], answer: 0, explain: 'Scores, then softmax.' },
      { q: 'What does causal masking prevent?', options: ['Tokens attending to later tokens', 'Long prompts', 'Hallucination', 'Overfitting'], answer: 0, explain: 'Each token only sees itself and earlier tokens.' },
      { q: 'What does every chat model fundamentally do?', options: ['Look up answers in a database', 'Predict the next token, over and over', 'Search the internet', 'Run SQL'], answer: 1, explain: 'Autoregressive generation.' },
      { q: 'Why have several attention heads?', options: ['Each can track a different kind of relationship', 'To use more memory', 'For redundancy if one fails', 'Tokenizers need them'], answer: 0, explain: 'Pronouns, syntax, topics and more in parallel.' },
      { q: 'What is the KV cache?', options: ['Saved keys and values of earlier tokens so they are not recomputed for each new token', 'A cache of whole answers', 'A database index', 'The tokenizer vocabulary'], answer: 0, explain: 'It speeds up generation, and costs memory for long contexts.' }
    ],
    project: {
      id: 'att-project',
      title: 'A full self-attention layer',
      instructions: `<p>Compute causal self-attention for a whole (tiny) sequence. Each token has a vector <code>x</code>; queries, keys and values are made by multiplying with matrices <code>Wq</code>, <code>Wk</code>, <code>Wv</code> (given, with <code>matVec(W, x)</code>). Write <code>selfAttention(xs)</code> that returns an array with one output vector per token, where token <i>i</i> attends to tokens 0 to <i>i</i> with scaled dot-product scores and softmax.</p>`,
      starter: sm + `
// a 2 × 2 matrix times a 2-number vector
const matVec = (W, x) => W.map((row) => dot(row, x));
const Wq = [[1, 0], [0, 1]];
const Wk = [[1, 0], [0, 1]];
const Wv = [[2, 0], [0, 2]];

function selfAttention(xs) {
}

console.log(selfAttention([[1, 0], [0, 1], [1, 1]]));`,
      solution: sm + `
const matVec = (W, x) => W.map((row) => dot(row, x));
const Wq = [[1, 0], [0, 1]];
const Wk = [[1, 0], [0, 1]];
const Wv = [[2, 0], [0, 2]];

function selfAttention(xs) {
  const Q = xs.map((x) => matVec(Wq, x));
  const K = xs.map((x) => matVec(Wk, x));
  const V = xs.map((x) => matVec(Wv, x));
  return Q.map((q, i) => {
    const scores = K.slice(0, i + 1).map((k) => dot(q, k) / Math.sqrt(q.length));
    const w = softmax(scores);
    return V[0].map((_, d) => w.reduce((s, wj, j) => s + wj * V[j][d], 0));
  });
}

console.log(selfAttention([[1, 0], [0, 1], [1, 1]]));`,
      tests: `
        const close = (a, b) => a.every((x, i) => Math.abs(x - b[i]) < 1e-6);
        const out = selfAttention([[1, 0], [0, 1], [1, 1]]);
        test('one output per token', () => assertEqual(out.length, 3));
        test('the first token copies its own value', () => assert(close(out[0], [2, 0]), 'got ' + out[0]));
        test('the second token leans towards itself', () => { const b = Math.exp(1 / Math.SQRT2); assert(close(out[1], [2 / (1 + b), 2 * b / (1 + b)]), 'got ' + out[1]); });
        test('the third token sees all three', () => { const s = Math.exp(1 / Math.SQRT2), t = Math.exp(2 / Math.SQRT2), z = 2 * s + t; assert(close(out[2], [(2 * s + 2 * t) / z, (2 * s + 2 * t) / z]), 'got ' + out[2]); });
        test('outputs do not change when a later token is added', () => assert(close(selfAttention([[1, 0], [0, 1]])[1], out[1]), 'token 1 must not see token 2'));
      `,
      hint: 'Make Q, K and V for every token first. Then, for token i, score only K[0..i].'
    }
  });
})();

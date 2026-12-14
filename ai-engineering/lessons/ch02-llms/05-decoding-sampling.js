(function () {
  var cand = `// the model's scores (logits) for the next token after "The weather today is"
const TOKENS = [' sunny', ' cloudy', ' warm', ' rainy', ' perfect', ' purple'];
const LOGITS = [3.2, 2.6, 2.4, 1.9, 1.2, -1.5];`;

  window.LESSONS.push({
    id: 'decoding-sampling',
    title: 'Decoding and Sampling',
    summary: 'How a model turns scores into the next token: logits and softmax, greedy decoding, temperature, top-k and top-p sampling, and the other generation settings (max tokens, stop sequences, seeds, penalties, log probabilities). Which settings to use for which task, and why output is rarely perfectly repeatable.',
    sections: [
      {
        heading: 'From scores to a choice',
        html: `
          <p>At the top of the transformer, the model produces one score for <b>every token in its vocabulary</b>: about 100,000 numbers. These raw scores are called <b>logits</b>. Softmax (the same function you met in attention) turns them into probabilities that add up to 1.</p>
          <p>After "The weather today is", the model might give <code>" sunny"</code> 38%, <code>" cloudy"</code> 21%, <code>" warm"</code> 17%, and tiny probabilities to thousands of other tokens. Now a <b>decoding strategy</b> has to pick one. That choice is the only place randomness enters generation, and you control it through the API's settings.</p>
          <p>Play with the dial below: change the temperature and the top-p cut-off, and sample a few times.</p>`
      },
      {
        heading: 'Greedy decoding',
        html: `
          <p>The simplest strategy: always pick the most likely token. This is <b>greedy decoding</b>. It is predictable, which is good for extraction and classification, but for open-ended writing it tends to be dull and can fall into loops ("I think that I think that I think…"), because the single most likely next token is not always the start of the best sentence.</p>`
      },
      {
        heading: 'Temperature',
        html: `
          <p><b>Temperature</b> divides every logit before the softmax:</p>
          <pre class="code-block">probability = softmax(logits ÷ temperature)</pre>
          <ul>
            <li><b>Temperature 0</b> (in practice) means greedy: always the top token.</li>
            <li><b>Below 1</b> sharpens the distribution: likely tokens become even more likely. More focused, more repetitive.</li>
            <li><b>1</b> uses the model's own probabilities.</li>
            <li><b>Above 1</b> flattens it: unlikely tokens get more chances. More varied, and eventually incoherent ("The weather today is purple").</li>
          </ul>`,
        examples: [
          {
            code: cand + `

for (const t of [0.2, 0.7, 1, 1.5]) {
  const p = AI.softmax(LOGITS, t);
  console.log('T=' + t, TOKENS.map((tok, i) => tok.trim() + ' ' + Math.round(p[i] * 100) + '%').join(', '));
}`
          }
        ]
      },
      {
        heading: 'Top-k and top-p',
        html: `
          <p>Temperature alone has a problem: with 100,000 tokens, even tiny probabilities add up, so a high temperature occasionally picks nonsense. Two filters cut off the long tail before sampling:</p>
          <ul>
            <li><b>Top-k</b>: keep only the <i>k</i> most likely tokens (say 40), then renormalise and sample.</li>
            <li><b>Top-p</b> (nucleus sampling): keep the smallest set of top tokens whose probabilities add up to at least <i>p</i> (say 0.9). When the model is confident, that may be 2 tokens; when it is unsure, 200. This adapts better than a fixed <i>k</i>, so top-p is the more common setting.</li>
          </ul>
          <p>Providers usually recommend changing <b>either</b> temperature <b>or</b> top-p, not both. Many default to something like temperature 1 and top-p near 1, and leave the rest to you.</p>`
      },
      {
        heading: 'The other generation settings',
        html: `
          <table class="tbl">
            <tr><th>Setting</th><th>What it does</th><th>Use it for</th></tr>
            <tr><td><b>max tokens</b></td><td>Stops generation after this many output tokens</td><td>Cost and latency limits. Check the stop reason: a cut-off answer may be incomplete JSON.</td></tr>
            <tr><td><b>stop sequences</b></td><td>Stops when the output contains a given string</td><td>Ending at a delimiter, e.g. <code>"\\n\\n"</code> or <code>"&lt;/answer&gt;"</code></td></tr>
            <tr><td><b>seed</b></td><td>Fixes the random choices (where supported)</td><td>More repeatable tests, though not guaranteed identical</td></tr>
            <tr><td><b>frequency / presence penalty</b></td><td>Lowers scores of tokens already used</td><td>Reducing repetition in long writing</td></tr>
            <tr><td><b>logprobs</b></td><td>Returns the probability of each chosen token (and alternatives)</td><td>Confidence signals, e.g. how sure a classifier was</td></tr>
          </table>
          <p>Which settings exist differs between providers and models. Reasoning models in particular often fix or ignore temperature, because their training depends on how they sample. Always check what your model supports.</p>`
      },
      {
        heading: 'Choosing settings, and repeatability',
        html: `
          <table class="tbl">
            <tr><th>Task</th><th>Suggested settings</th></tr>
            <tr><td>Classification, extraction, routing, JSON</td><td>Temperature 0 or low; strict format; short max tokens</td></tr>
            <tr><td>Question answering from documents</td><td>Low temperature (0 to 0.3)</td></tr>
            <tr><td>Code generation</td><td>Low to medium; or sample several and pick one that passes the tests</td></tr>
            <tr><td>Marketing copy, brainstorming, stories</td><td>Higher temperature (0.7 to 1+) for variety</td></tr>
          </table>
          <p>Even at temperature 0, outputs are often <b>not perfectly repeatable</b>. Providers batch requests together on shared hardware, and tiny differences in floating-point arithmetic can flip a near-tie between two tokens; after that, the rest of the text differs. Model versions also change. So never build a feature that depends on getting byte-identical output twice: validate outputs instead, and test with many samples.</p>`,
        tip: 'A useful trick for hard tasks: sample several answers at a moderate temperature and pick the one that passes your checks (or that most samples agree on).'
      }
    ],
    mistakes: [
      'Using a high temperature for extraction or JSON, then fighting random format errors.',
      'Using temperature 0 for creative writing and getting repetitive, flat text.',
      'Assuming temperature 0 guarantees identical outputs every time.',
      'Ignoring the stop reason, and treating an answer cut off by max tokens as complete.',
      'Tuning temperature and top-p together, which makes their effects hard to reason about.'
    ],
    recap: [
      'The model outputs a score (logit) for every token; softmax turns them into probabilities.',
      'Greedy picks the top token: predictable but repetitive for open writing.',
      'Temperature divides logits: low is focused, high is varied; top-k and top-p cut off the unlikely tail.',
      'Max tokens, stop sequences, seeds, penalties and logprobs are the other main controls; support varies by model.',
      'Low temperature for exact tasks, higher for creative ones; never rely on byte-identical repeats.'
    ],
    exercises: [
      {
        id: 'ds-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Low or high temperature?',
        instructions: '<p>Would you use a low or a high temperature for each task?</p>',
        buckets: ['Low (0 to 0.3)', 'High (0.7 or more)'],
        items: [
          { text: 'Extract the invoice number and total as JSON', bucket: 'Low (0 to 0.3)', why: 'There is one right answer; variety only adds errors.' },
          { text: 'Brainstorm 20 names for a coffee shop', bucket: 'High (0.7 or more)', why: 'You want many different ideas.' },
          { text: 'Classify a ticket as Billing, Shipping or Technical', bucket: 'Low (0 to 0.3)', why: 'Consistent decisions matter.' },
          { text: 'Write three different taglines to A/B test', bucket: 'High (0.7 or more)', why: 'Variety is the point.' },
          { text: 'Answer a question from the company handbook', bucket: 'Low (0 to 0.3)', why: 'Stick closely to the source.' },
          { text: 'Write a bedtime story with surprising twists', bucket: 'High (0.7 or more)', why: 'Creativity benefits from less likely tokens.' }
        ],
        hint: 'Is there one right answer, or do you want variety?'
      },
      {
        id: 'ds-cut',
        kind: 'scenario',
        type: 'choice',
        title: 'Broken JSON, sometimes',
        instructions: '<p>About 2% of responses from an extraction feature fail to parse as JSON. They all end in the middle of a string. The request sets <code>max tokens: 200</code>, and the stop reason on the failures is <code>max_tokens</code>. What is going on?</p>',
        options: [
          { text: 'The temperature is too high', why: 'The stop reason says the answer was cut off, not garbled.' },
          { text: 'Long documents need more than 200 output tokens, so the answer is cut off mid-JSON', why: 'Yes. Raise the limit, ask for a more compact format, and always check the stop reason before parsing.' },
          { text: 'The model does not support JSON', why: '98% parse fine.' },
          { text: 'The tokenizer is broken', why: 'Nothing points to the tokenizer.' }
        ],
        answer: 1,
        hint: 'Read the stop reason.'
      },
      {
        id: 'ds-topp',
        title: 'Top-p filtering',
        instructions: `<p>Write <code>topP(probs, p)</code>. <code>probs</code> is an array of probabilities that add up to 1. Keep the smallest set of the most likely tokens whose probabilities add up to <b>at least</b> <code>p</code>, set every other probability to 0, and renormalise so the kept ones add up to 1 again. Return a new array in the <b>original order</b>.</p>`,
        starter: `function topP(probs, p) {
}

console.log(topP([0.5, 0.3, 0.15, 0.05], 0.8));   // [0.625, 0.375, 0, 0]`,
        solution: `function topP(probs, p) {
  const order = probs.map((x, i) => i).sort((a, b) => probs[b] - probs[a]);
  const keep = new Set();
  let total = 0;
  for (const i of order) {
    keep.add(i);
    total += probs[i];
    if (total >= p - 1e-12) break;
  }
  return probs.map((x, i) => (keep.has(i) ? x / total : 0));
}

console.log(topP([0.5, 0.3, 0.15, 0.05], 0.8));`,
        tests: `
          const close = (a, b) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
          test('keeps the top two', () => assert(close(topP([0.5, 0.3, 0.15, 0.05], 0.8), [0.625, 0.375, 0, 0]), 'got ' + topP([0.5, 0.3, 0.15, 0.05], 0.8)));
          test('keeps original order', () => assert(close(topP([0.1, 0.6, 0.3], 0.85), [0, 2 / 3, 1 / 3]), 'got ' + topP([0.1, 0.6, 0.3], 0.85)));
          test('a confident model keeps one token', () => assert(close(topP([0.95, 0.03, 0.02], 0.9), [1, 0, 0]), 'got ' + topP([0.95, 0.03, 0.02], 0.9)));
          test('p = 1 keeps everything', () => assert(close(topP([0.25, 0.25, 0.5], 1), [0.25, 0.25, 0.5]), 'got ' + topP([0.25, 0.25, 0.5], 1)));
        `,
        hint: 'Sort the indexes by probability, add until you reach p, then divide the kept ones by their total.'
      }
    ],
    quiz: [
      { q: 'What are logits?', options: ['The model\'s raw scores for every possible next token', 'Error messages', 'Token ids', 'Log files'], answer: 0, explain: 'Softmax turns them into probabilities.' },
      { q: 'A temperature of 0 means…', options: ['Random choice', 'Always pick the most likely token (greedy)', 'No output', 'Maximum creativity'], answer: 1, explain: 'In practice, greedy decoding.' },
      { q: 'Raising the temperature…', options: ['Makes unlikely tokens more likely to be chosen', 'Makes the model smarter', 'Shortens answers', 'Lowers cost'], answer: 0, explain: 'It flattens the distribution.' },
      { q: 'Top-p = 0.9 keeps…', options: ['The 90 most likely tokens', 'The smallest set of top tokens whose probabilities add up to 90%', '90% of the vocabulary', 'Tokens with probability above 0.9'], answer: 1, explain: 'Nucleus sampling adapts to how confident the model is.' },
      { q: 'Why might two identical requests at temperature 0 still give different answers?', options: ['Tiny numerical differences on shared hardware can flip a near-tie', 'The API is broken', 'Temperature 0 is random', 'They never differ'], answer: 0, explain: 'Validate outputs instead of relying on exact repeats.' },
      { q: 'A response\'s stop reason is "max_tokens". You should…', options: ['Treat it as complete', 'Assume it may be cut off and check before using it', 'Retry with temperature 2', 'Ignore it'], answer: 1, explain: 'It ended because of the limit, not because it was finished.' }
    ],
    project: {
      id: 'ds-project',
      title: 'Build a sampler',
      instructions: `<p>Write <code>sample(logits, opts, rng)</code> that picks the index of the next token. <code>opts</code> has <code>temperature</code>, <code>topK</code> and <code>topP</code>; <code>rng</code> is a function returning a random number from 0 to 1 (use <code>AI.rng(seed)</code> to make one).</p>
        <ol>
          <li>If <code>temperature</code> is 0, return the index of the largest logit.</li>
          <li>Otherwise probabilities = <code>AI.softmax(logits, temperature)</code>.</li>
          <li>Keep only the <code>topK</code> most likely tokens (if <code>topK</code> is set), then apply top-p to what remains (if <code>topP</code> is set): keep the smallest group of the most likely remaining tokens reaching at least <code>topP</code> of the remaining total.</li>
          <li>Renormalise, draw <code>r = rng()</code>, and walk through the kept tokens <b>in index order</b>, adding probabilities until the running total exceeds <code>r</code>; return that index.</li>
        </ol>`,
      starter: cand + `

function sample(logits, opts, rng) {
}

const rng = AI.rng(42);
for (let i = 0; i < 5; i++) console.log(TOKENS[sample(LOGITS, { temperature: 0.8, topK: 4, topP: 0.9 }, rng)]);
console.log('greedy:', TOKENS[sample(LOGITS, { temperature: 0 }, rng)]);`,
      solution: cand + `

function sample(logits, opts, rng) {
  if (opts.temperature === 0) return logits.indexOf(Math.max(...logits));
  const probs = AI.softmax(logits, opts.temperature);
  let order = probs.map((p, i) => i).sort((a, b) => probs[b] - probs[a]);
  if (opts.topK) order = order.slice(0, opts.topK);
  if (opts.topP) {
    const total = order.reduce((s, i) => s + probs[i], 0);
    const kept = [];
    let run = 0;
    for (const i of order) { kept.push(i); run += probs[i]; if (run >= opts.topP * total - 1e-12) break; }
    order = kept;
  }
  const keep = new Set(order);
  const sum = order.reduce((s, i) => s + probs[i], 0);
  const r = rng();
  let acc = 0, last = order[0];
  for (let i = 0; i < probs.length; i++) {
    if (!keep.has(i)) continue;
    acc += probs[i] / sum;
    last = i;
    if (acc > r) return i;
  }
  return last;
}

const rng = AI.rng(42);
for (let i = 0; i < 5; i++) console.log(TOKENS[sample(LOGITS, { temperature: 0.8, topK: 4, topP: 0.9 }, rng)]);
console.log('greedy:', TOKENS[sample(LOGITS, { temperature: 0 }, rng)]);`,
      tests: `
        const fixed = (x) => () => x;
        test('temperature 0 is greedy', () => assertEqual(sample(LOGITS, { temperature: 0 }, fixed(0.99)), 0));
        test('a low random number picks the first kept token', () => assertEqual(sample(LOGITS, { temperature: 1 }, fixed(0)), 0));
        test('a high random number picks the last kept token', () => assertEqual(sample(LOGITS, { temperature: 1, topK: 3 }, fixed(0.999)), 2));
        test('top-k removes "purple"', () => { const rng = AI.rng(7); for (let i = 0; i < 200; i++) assert(sample(LOGITS, { temperature: 2, topK: 5 }, rng) !== 5, 'purple was sampled'); });
        test('top-p 0.01 keeps only the best', () => assertEqual(sample(LOGITS, { temperature: 1, topP: 0.01 }, fixed(0.9)), 0));
        test('samples follow the probabilities', () => {
          const rng = AI.rng(3), n = [0, 0, 0, 0, 0, 0];
          for (let i = 0; i < 2000; i++) n[sample(LOGITS, { temperature: 1 }, rng)]++;
          assert(n[0] > n[1] && n[1] > n[3] && n[3] > n[5], 'counts ' + n);
        });
      `,
      hint: 'Work with a list of indexes sorted by probability. Filter it with top-k, then top-p, then sample by walking the kept indexes in their original order.'
    }
  });
})();

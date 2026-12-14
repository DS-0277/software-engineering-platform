(function () {
  var bpe = `// count how often each neighbouring pair appears in a list of tokens
function pairCounts(tokens) {
  const counts = new Map();
  for (let i = 0; i < tokens.length - 1; i++) {
    const pair = tokens[i] + '|' + tokens[i + 1];
    counts.set(pair, (counts.get(pair) || 0) + 1);
  }
  return counts;
}

// replace every a,b neighbour pair with the single token ab
function merge(tokens, a, b) {
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    if (i < tokens.length - 1 && tokens[i] === a && tokens[i + 1] === b) { out.push(a + b); i++; }
    else out.push(tokens[i]);
  }
  return out;
}`;

  window.LESSONS.push({
    id: 'tokens',
    title: 'Tokens and Tokenization',
    summary: 'Models do not read letters or words: they read tokens. How byte-pair encoding builds a vocabulary of word pieces, why token counts differ between languages and between text and code, and what tokens mean for cost, context limits and some famous model blind spots.',
    sections: [
      {
        heading: 'What a model actually reads',
        html: `
          <figure class="ai-cover"><img src="images/oak-models.jpg" alt="Floating oak tiles and ceramic blocks arranged from scattered pieces into a tidy line, joined by coloured cords."><figcaption>Text becomes a row of pieces before a model can work with it.</figcaption></figure>
          <p>A language model is a program that works on numbers. Before it can read your prompt, the text has to be cut into pieces, and each piece replaced by a number from a fixed list. The pieces are called <b>tokens</b>, the list is the <b>vocabulary</b>, and the program that does the cutting is the <b>tokenizer</b>.</p>
          <p>Tokens are usually <b>pieces of words</b>. Common words are a single token, often with the space in front included (<code>" the"</code>, <code>" model"</code>). Rarer words are split into several pieces (<code>" un" "believ" "able"</code>). Punctuation, digits and emoji are tokens too. A typical vocabulary has 50,000 to 250,000 tokens.</p>
          <p>Type into the tokenizer below. It is the toy kit's real tokenizer, trained on a small English text, so it splits more than a production tokenizer would, but it works exactly the same way.</p>`
      },
      {
        heading: 'Why not letters, or whole words?',
        html: `
          <ul>
            <li><b>Letters</b> would make every text very long: a 1,000-word essay would be about 6,000 steps. Models pay for every step (in time, memory and money), and long sequences are harder to learn from.</li>
            <li><b>Whole words</b> would need an enormous vocabulary (every name, typo, product code and word in every language) and would still fail on new words.</li>
            <li><b>Word pieces</b> are the compromise: common words are cheap single tokens, and anything else can still be spelled out from smaller pieces, down to single bytes if needed. No text is ever "unknown".</li>
          </ul>
          <p>A rule of thumb for English: <b>one token is about four characters, or three-quarters of a word</b>. 1,000 tokens is roughly 750 words. Providers give exact counts in every API response, and offer token-counting endpoints, so measure rather than guess when it matters.</p>`
      },
      {
        heading: 'Byte-pair encoding, step by step',
        html: `
          <p>The most common way to build a vocabulary is <b>byte-pair encoding (BPE)</b>. It is a surprisingly simple algorithm, run once on a huge amount of text before the model is trained:</p>
          <ol>
            <li>Start with every text split into single characters (bytes).</li>
            <li>Count every pair of neighbouring tokens across the whole text.</li>
            <li>Take the most frequent pair, for example <code>t</code> + <code>h</code>, and <b>merge</b> it into a new token <code>th</code> everywhere.</li>
            <li>Repeat, thousands of times. <code>th</code> + <code>e</code> becomes <code>the</code>; <code>" "</code> + <code>the</code> becomes <code>" the"</code>.</li>
          </ol>
          <p>The list of merges, in order, <i>is</i> the tokenizer. To tokenize new text, split it into characters and apply the same merges in the same order. Step through the merges in the scene to watch a vocabulary grow from letters into words.</p>`,
        examples: [
          {
            code: bpe + `

let tokens = 'the cat sat on the mat'.split('');
for (let step = 1; step <= 5; step++) {
  const counts = pairCounts(tokens);
  const [best] = [...counts.entries()].sort((x, y) => y[1] - x[1]);
  const [a, b] = best[0].split('|');
  tokens = merge(tokens, a, b);
  console.log('merge ' + step + ': "' + a + '" + "' + b + '" →', tokens.map((t) => '[' + t + ']').join(''));
}`
          }
        ]
      },
      {
        heading: 'Tokens are not fair',
        html: `
          <p>Because the vocabulary is learned from training text, whatever was common in that text gets cheap tokens. That has real consequences:</p>
          <ul>
            <li><b>Languages.</b> English is usually the cheapest. Many other languages, especially those with non-Latin scripts, need 1.5 to 3 times more tokens for the same meaning, so they cost more and fit less into the context window. Newer tokenizers have narrowed this gap but not closed it.</li>
            <li><b>Code and data.</b> Indentation, brackets and long identifiers can be token-hungry. JSON with long key names costs more than the same data in a compact format.</li>
            <li><b>Numbers.</b> A number like <code>1234567</code> may be split as <code>123</code> <code>456</code> <code>7</code>. The model never sees individual digits lined up, one reason models used to be weak at arithmetic.</li>
            <li><b>Capitals and spacing.</b> <code>"Hello"</code>, <code>" hello"</code> and <code>"HELLO"</code> can be completely different tokens.</li>
          </ul>`
      },
      {
        heading: 'Famous blind spots',
        html: `
          <p>Some puzzling model mistakes make sense once you think in tokens. Ask a model how many letter r's are in "strawberry" and older models often said two. The model never saw letters: it saw something like <code>"str" "aw" "berry"</code>, three opaque numbers. Counting letters, reversing words, rhyming and spelling all require information that tokenization hides.</p>
          <p>Modern models handle many of these cases, partly because they have learned spelling from data and partly because reasoning models can spell a word out letter by letter before counting. But the lesson for engineers stands: <b>if a task depends on characters, do it in code</b>. Validate lengths, formats, character counts and string operations with ordinary functions, not with a model.</p>`,
        tip: 'Need exactly 160 characters for an SMS? Let the model write it, then check and trim it in code.'
      },
      {
        heading: 'What tokens mean for engineers',
        html: `
          <table class="tbl">
            <tr><th>Topic</th><th>Why tokens matter</th></tr>
            <tr><td><b>Cost</b></td><td>You pay per input and output token (Chapter 1).</td></tr>
            <tr><td><b>Context limits</b></td><td>The context window is measured in tokens; your prompt plus the answer must fit.</td></tr>
            <tr><td><b>Latency</b></td><td>Output is generated one token at a time.</td></tr>
            <tr><td><b>Output limits</b></td><td>The <code>max tokens</code> setting cuts the answer off after that many tokens, possibly mid-sentence.</td></tr>
            <tr><td><b>Switching models</b></td><td>Different model families use different tokenizers, so the same prompt can be 10 to 30% more or fewer tokens on another model.</td></tr>
          </table>`
      }
    ],
    mistakes: [
      'Estimating cost by counting words or characters instead of tokens.',
      'Assuming a prompt that fits one model\'s context window fits another\'s: tokenizers differ.',
      'Asking a model to count characters, reverse strings or enforce exact lengths without checking in code.',
      'Forgetting that non-English users may cost two or three times more per message.',
      'Sending verbose JSON with long keys when a compact format would carry the same information.'
    ],
    recap: [
      'Models read tokens: word pieces mapped to numbers from a fixed vocabulary.',
      'Byte-pair encoding builds the vocabulary by repeatedly merging the most frequent neighbouring pair.',
      'English is roughly 4 characters or 0.75 words per token; other languages and code often need more.',
      'Tokenization hides letters, which explains some spelling and counting mistakes. Do character work in code.',
      'Cost, context limits, latency and output limits are all measured in tokens.'
    ],
    exercises: [
      {
        id: 'tok-estimate',
        kind: 'estimate',
        title: 'How many tokens?',
        instructions: '<p>A help article is 3,000 English words long. Using the rule of thumb (one token is about three-quarters of a word), roughly how many tokens is it?</p>',
        answer: 4000,
        range: [3700, 4300],
        unit: 'tokens',
        steps: '3,000 words ÷ 0.75 words per token = <b>4,000 tokens</b>. In another language the same article might be 6,000 to 10,000.',
        hint: 'Divide words by 0.75.'
      },
      {
        id: 'tok-blind',
        kind: 'scenario',
        type: 'choice',
        title: 'Exactly 40 characters',
        instructions: '<p>A shop needs product titles of <b>at most 40 characters</b> for a price label. The model often returns 43 or 47. What is the most reliable fix?</p>',
        options: [
          { text: 'Write "MAXIMUM 40 CHARACTERS" in capitals in the prompt', why: 'Helps a little, but the model does not see characters directly and will still miss sometimes.' },
          { text: 'Ask for a short title, then check the length in code and ask again or trim at a word boundary if it is too long', why: 'Yes. Character counts are exact work: do them in code, and let the model do the creative part.' },
          { text: 'Use a bigger model', why: 'Better, but still not guaranteed.' },
          { text: 'Set max tokens to 40', why: '40 tokens is about 160 characters, and the cut would land mid-word.' }
        ],
        answer: 1,
        hint: 'Tokens hide characters.'
      },
      {
        id: 'tok-merge',
        title: 'One step of BPE',
        instructions: `<p>Write the two building blocks of byte-pair encoding:</p>
          <ul>
            <li><code>mostFrequentPair(tokens)</code> returns the most frequent neighbouring pair as an array <code>[a, b]</code>. If two pairs are equally frequent, return the one that appears <b>first</b> in the text. Return <code>null</code> if there are fewer than two tokens.</li>
            <li><code>merge(tokens, a, b)</code> returns a new array where every neighbouring <code>a</code>, <code>b</code> is replaced by <code>a + b</code> (scan left to right, so <code>a a a</code> with pair <code>a,a</code> gives <code>aa a</code>).</li>
          </ul>`,
        starter: `function mostFrequentPair(tokens) {
}

function merge(tokens, a, b) {
}

const t = 'banana'.split('');
const p = mostFrequentPair(t);
console.log(p, merge(t, p[0], p[1]));`,
        solution: `function mostFrequentPair(tokens) {
  const counts = new Map();
  for (let i = 0; i < tokens.length - 1; i++) {
    const key = JSON.stringify([tokens[i], tokens[i + 1]]);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  let best = null, bestN = 0;
  for (const [key, n] of counts) {      // a Map keeps insertion order: first seen wins ties
    if (n > bestN) { best = key; bestN = n; }
  }
  return best ? JSON.parse(best) : null;
}

function merge(tokens, a, b) {
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    if (i < tokens.length - 1 && tokens[i] === a && tokens[i + 1] === b) { out.push(a + b); i++; }
    else out.push(tokens[i]);
  }
  return out;
}

const t = 'banana'.split('');
const p = mostFrequentPair(t);
console.log(p, merge(t, p[0], p[1]));`,
        tests: `
          test('banana: "a","n" is most frequent', () => assertEqual(mostFrequentPair('banana'.split('')), ['a', 'n']));
          test('ties go to the first pair seen', () => assertEqual(mostFrequentPair(['x', 'y', 'z', 'w']), ['x', 'y']));
          test('too short', () => assertEqual(mostFrequentPair(['a']), null));
          test('merge banana', () => assertEqual(merge('banana'.split(''), 'a', 'n'), ['b', 'an', 'an', 'a']));
          test('merge scans left to right', () => assertEqual(merge(['a', 'a', 'a'], 'a', 'a'), ['aa', 'a']));
          test('merge works on multi-letter tokens', () => assertEqual(merge([' ', 'th', 'e', ' ', 'th', 'e'], 'th', 'e'), [' ', 'the', ' ', 'the']));
        `,
        hint: 'Count pairs in a Map (it remembers insertion order). Use a key that cannot be confused, such as JSON.stringify([a, b]).'
      }
    ],
    quiz: [
      { q: 'What is a token?', options: ['Always one word', 'Always one letter', 'A piece of text (often part of a word) that the model reads as one unit', 'A password'], answer: 2, explain: 'Word pieces from a fixed vocabulary.' },
      { q: 'BPE builds its vocabulary by…', options: ['Merging the most frequent neighbouring pair, again and again', 'Listing every dictionary word', 'Picking random letters', 'Asking linguists'], answer: 0, explain: 'The ordered list of merges is the tokenizer.' },
      { q: 'About how many tokens is 750 English words?', options: ['100', '1,000', '5,000', '750,000'], answer: 1, explain: 'Roughly 0.75 words per token.' },
      { q: 'Why did models struggle to count letters in a word?', options: ['They are bad at maths', 'They see tokens, not letters', 'Letters are not in the training data', 'Counting is forbidden'], answer: 1, explain: 'Tokenization hides the letters.' },
      { q: 'The same prompt on a different model family may use a different number of tokens because…', options: ['Tokenizers differ between model families', 'Prices differ', 'Models round numbers', 'It never does'], answer: 0, explain: 'Each family trains its own vocabulary.' },
      { q: 'A product sells to Japanese and English speakers. Per message, Japanese users will often…', options: ['Cost about the same', 'Use more tokens, so cost more and fit less', 'Use fewer tokens', 'Not be supported'], answer: 1, explain: 'Vocabularies favour what was common in training text.' }
    ],
    project: {
      id: 'tok-project',
      title: 'Train a tiny tokenizer',
      instructions: `<p>Put the pieces together. <code>pairCounts</code> and <code>merge</code> are written for you (pairs are keys like <code>'t|h'</code>). Write:</p>
        <ul>
          <li><code>train(text, numMerges)</code>: split <code>text</code> into characters, then repeat <code>numMerges</code> times: find the most frequent pair (ties: the first one in the Map, which is the first seen), stop early if the best pair occurs only once, merge it, and record <code>[a, b]</code>. Return the list of merges.</li>
          <li><code>encode(text, merges)</code>: split new text into characters and apply every merge, in order. Return the tokens.</li>
        </ul>`,
      starter: bpe + `

function train(text, numMerges) {
}

function encode(text, merges) {
}

const merges = train('the cat and the hat and the bat', 6);
console.log(merges);
console.log(encode('the rat and the cat', merges));`,
      solution: bpe + `

function train(text, numMerges) {
  let tokens = text.split('');
  const merges = [];
  for (let s = 0; s < numMerges; s++) {
    let best = null, bestN = 0;
    for (const [pair, n] of pairCounts(tokens)) if (n > bestN) { best = pair; bestN = n; }
    if (!best || bestN < 2) break;
    const [a, b] = best.split('|');
    tokens = merge(tokens, a, b);
    merges.push([a, b]);
  }
  return merges;
}

function encode(text, merges) {
  let tokens = text.split('');
  for (const [a, b] of merges) tokens = merge(tokens, a, b);
  return tokens;
}

const merges = train('the cat and the hat and the bat', 6);
console.log(merges);
console.log(encode('the rat and the cat', merges));`,
      tests: `
        test('first merges on the example', () => { const m = train('the cat and the hat and the bat', 6); assertEqual(m.slice(0, 2), [['t', 'h'], ['th', 'e']]); });
        test('stops when no pair repeats', () => assertEqual(train('abc', 10), []));
        test('encode applies merges in order', () => assertEqual(encode('the', [['t', 'h'], ['th', 'e']]), ['the']));
        test('encode leaves unknown text as characters', () => assertEqual(encode('xyz', [['t', 'h']]), ['x', 'y', 'z']));
        test('fewer tokens after training', () => { const m = train('the cat and the hat and the bat', 8); assert(encode('the cat', m).length < 7, 'expected the text to compress'); });
      `,
      hint: 'train is a loop around pairCounts and merge. encode just replays the merges.'
    }
  });
})();

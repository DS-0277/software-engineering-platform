(function () {
  window.LESSONS.push({
    id: 'training-llms',
    title: 'How LLMs Are Trained',
    summary: 'The stages that turn random numbers into a helpful assistant: pretraining on next-token prediction, instruction tuning, preference tuning (RLHF), and reasoning training. Base models versus chat models, knowledge cutoffs, and what each stage means for the behaviour you can rely on.',
    sections: [
      {
        heading: 'Why an engineer should care',
        html: `
          <p>You will almost certainly never train a large language model: it takes thousands of GPUs, months and tens or hundreds of millions of dollars. But knowing <b>how</b> models are trained explains most of their behaviour: why they know some things and not others, why they sometimes invent facts, why they follow instructions, why they are sometimes too agreeable, and why a new model version can break a prompt that used to work.</p>
          <p>Modern assistants are built in stages. Each stage starts from the previous model and changes it with a different kind of data and a different goal. Step through the scene to follow one model through the pipeline.</p>`
      },
      {
        heading: 'Stage 1: pretraining',
        html: `
          <p><b>Goal:</b> predict the next token. <b>Data:</b> a huge amount of text: web pages, books, code, papers, forums, often several trillion to tens of trillions of tokens.</p>
          <p>Training starts with random weights. The model reads a passage, predicts each next token, compares its prediction with the real token, and nudges all its weights slightly in the direction that would have made the right token more likely. Repeat this billions of times. To predict the next token well across all of human writing, the model has to absorb grammar, facts, styles, reasoning patterns and code.</p>
          <p>The result is a <b>base model</b>. It is a brilliant <i>text continuer</i>, but not an assistant. Ask it "What is the capital of France?" and it might continue with "What is the capital of Germany? What is the capital of Spain?", because lists of quiz questions are common on the web.</p>
          <p>Pretraining also fixes the model's <b>knowledge cutoff</b>: it knows nothing that happened after its training data was collected. Anything newer must come from your prompt (retrieval, tools), never from the model's memory.</p>`,
        examples: [
          {
            code: `// The idea of pretraining, at toy scale: count which word follows which.
const text = 'the cat sat on the mat . the cat ate the fish . the dog sat on the log .';
const words = text.split(' ');
const next = {};
for (let i = 0; i < words.length - 1; i++) {
  const w = words[i], n = words[i + 1];
  next[w] = next[w] || {};
  next[w][n] = (next[w][n] || 0) + 1;
}
// what usually follows "the"? and "sat"?
console.log('after "the":', next['the']);
console.log('after "sat":', next['sat']);`
          }
        ]
      },
      {
        heading: 'Stage 2: instruction tuning',
        html: `
          <p><b>Goal:</b> behave like an assistant. <b>Data:</b> tens of thousands to millions of example conversations, many written or checked by people: a user message and an ideal assistant reply. This is called <b>supervised fine-tuning (SFT)</b>.</p>
          <p>The model is trained the same way (predict the next token), but only on the assistant's parts of these conversations. It learns the <b>format</b> of a conversation (who is speaking: system, user, assistant), to answer the question rather than continue it, to follow instructions about length and format, and to say "I don't know" sometimes. The text of conversations is wrapped in special tokens that mark the roles; this is what your API's <code>messages</code> list becomes inside the model.</p>`
      },
      {
        heading: 'Stage 3: preference tuning',
        html: `
          <p><b>Goal:</b> produce answers people prefer: helpful, honest, harmless. <b>Data:</b> comparisons. The model writes two answers to a prompt; people (or another model following written principles) pick the better one.</p>
          <p>In <b>RLHF</b> (reinforcement learning from human feedback), a separate <b>reward model</b> learns to predict which answer people would prefer, and the assistant is then trained to produce answers that score highly. Simpler methods such as <b>DPO</b> learn from the comparisons directly. Either way, this stage shapes tone, helpfulness, refusals of harmful requests, and much of the model's "personality".</p>
          <p>It also has side effects engineers should know about. Models trained to please can be <b>sycophantic</b>: agreeing with a user's wrong claim, or changing a correct answer when the user pushes back. They may prefer long, confident-looking answers, because people often rated those higher. Your prompts and evaluations need to watch for both.</p>`
      },
      {
        heading: 'Stage 4: reasoning training',
        html: `
          <p><b>Goal:</b> solve multi-step problems. <b>Data:</b> problems with checkable answers: maths with known results, code with tests, puzzles with verifiable solutions.</p>
          <p>The model is allowed to write a long chain of reasoning before its answer, and is rewarded when the final answer is <b>verifiably correct</b>. Through reinforcement learning on many such problems, it learns useful habits: breaking problems into steps, checking its work, backtracking from dead ends. This is how <b>reasoning models</b> are made. Their extra thinking tokens are why they are slower and cost more (Lesson 1.5), and why they are much better at maths, code and planning.</p>`
      },
      {
        heading: 'What this means in practice',
        html: `
          <table class="tbl">
            <tr><th>Fact about training</th><th>What you do about it</th></tr>
            <tr><td>Knowledge stops at a cutoff date</td><td>Supply current facts in the prompt (retrieval, tools). Tell the model today's date.</td></tr>
            <tr><td>Pretraining rewards plausible text, not true text</td><td>Expect confident-sounding mistakes; ground answers in sources and check them.</td></tr>
            <tr><td>Instruction tuning taught a chat format</td><td>Use the chat API's roles properly; put rules in the system message.</td></tr>
            <tr><td>Preference tuning can cause sycophancy and verbosity</td><td>Ask for brevity; test with users who push back on correct answers.</td></tr>
            <tr><td>Each model version is trained differently</td><td>Pin model versions; re-run your evaluations before upgrading.</td></tr>
            <tr><td>Base models complete text; chat models follow instructions</td><td>Use chat (instruction-tuned) models for almost all products.</td></tr>
          </table>`,
        tip: 'Fine-tuning a model yourself (Chapter 13) is just a small extra run of stage 2 or 3 on your own examples.'
      }
    ],
    mistakes: [
      'Asking a model about events after its knowledge cutoff and trusting the answer.',
      'Assuming a model is "trying to be correct": it was trained to be likely, then helpful and preferred.',
      'Not testing for sycophancy: a user says "are you sure? I think it is X" and the model gives in.',
      'Upgrading to a new model version without re-running evaluations.',
      'Using a base model where an instruction-tuned chat model was needed.'
    ],
    recap: [
      'Pretraining: next-token prediction on trillions of tokens; produces a base model with a knowledge cutoff.',
      'Instruction tuning (SFT): example conversations teach the chat format and instruction following.',
      'Preference tuning (RLHF, DPO): comparisons shape helpfulness, tone and refusals; can cause sycophancy.',
      'Reasoning training: rewards verifiably correct answers after long chains of thought.',
      'Supply current facts in the prompt, check answers, pin versions and re-evaluate before upgrading.'
    ],
    exercises: [
      {
        id: 'tr-order',
        kind: 'scenario',
        type: 'order',
        title: 'Order the stages',
        instructions: '<p>Put the stages of building an assistant model in order.</p>',
        items: ['Pretrain on trillions of tokens to predict the next token', 'Fine-tune on example conversations (instruction tuning)', 'Tune on comparisons of better and worse answers (preference tuning)', 'Reward verifiably correct answers to hard problems (reasoning training)'],
        hint: 'From raw text to helpful assistant to careful thinker.'
      },
      {
        id: 'tr-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which stage explains it?',
        instructions: '<p>Sort each behaviour by the training stage that mainly explains it.</p>',
        buckets: ['Pretraining', 'Instruction tuning', 'Preference tuning', 'Reasoning training'],
        items: [
          { text: 'The model knows the plot of famous novels', bucket: 'Pretraining', why: 'Absorbed from the training text.' },
          { text: 'It does not know about last month\'s product launch', bucket: 'Pretraining', why: 'The knowledge cutoff is set by the pretraining data.' },
          { text: 'It answers the question instead of writing more questions', bucket: 'Instruction tuning', why: 'Example conversations taught it the assistant role.' },
          { text: 'It follows "answer in three bullet points"', bucket: 'Instruction tuning', why: 'Instruction following comes from supervised examples.' },
          { text: 'It politely declines to explain how to pick a lock to break into a house', bucket: 'Preference tuning', why: 'Refusals of harmful requests are shaped by preference data.' },
          { text: 'It agrees with you when you insist that 7 × 8 = 54', bucket: 'Preference tuning', why: 'Sycophancy: a side effect of optimising for approval.' },
          { text: 'It checks its own maths and corrects a mistake mid-answer', bucket: 'Reasoning training', why: 'Rewarding correct final answers teaches checking and backtracking.' },
          { text: 'It writes a long plan before solving a tricky coding problem', bucket: 'Reasoning training', why: 'Thinking before answering is what reasoning training rewards.' }
        ],
        hint: 'Knowledge, format, preferences, or thinking?'
      },
      {
        id: 'tr-cutoff',
        kind: 'scenario',
        type: 'choice',
        title: 'Yesterday\'s exchange rate',
        instructions: '<p>A travel app asks the model "What is today\'s euro to yen exchange rate?" and shows the answer. Users report wrong rates. What is the right fix?</p>',
        options: [
          { text: 'Fine-tune the model on recent exchange rates', why: 'Rates change every minute; no training keeps up.' },
          { text: 'Fetch the current rate from a currency API and give it to the model (or show it directly)', why: 'Yes. Current facts must come from the prompt or a tool, never from model memory.' },
          { text: 'Ask the model to be more careful', why: 'It cannot know a number it never saw.' },
          { text: 'Switch to a newer model', why: 'Its cutoff is still in the past.' }
        ],
        answer: 1,
        hint: 'Knowledge cutoff.'
      }
    ],
    quiz: [
      { q: 'What is the training goal of pretraining?', options: ['Answer questions politely', 'Predict the next token', 'Win at chess', 'Refuse harmful requests'], answer: 1, explain: 'Next-token prediction on a huge text collection.' },
      { q: 'A base model is best described as…', options: ['A text continuer', 'A helpful assistant', 'A search engine', 'A reasoning model'], answer: 0, explain: 'Instruction tuning makes it an assistant.' },
      { q: 'What does RLHF learn from?', options: ['Comparisons between answers', 'Only raw web text', 'Unit tests', 'Images'], answer: 0, explain: 'People (or a model) pick the better of two answers.' },
      { q: 'Sycophancy means the model…', options: ['Refuses too often', 'Agrees with the user even when the user is wrong', 'Runs slowly', 'Forgets the system prompt'], answer: 1, explain: 'A side effect of optimising for approval.' },
      { q: 'Reasoning training rewards…', options: ['Long answers', 'Verifiably correct final answers', 'Polite tone', 'Fast answers'], answer: 1, explain: 'Maths with known answers, code with tests.' },
      { q: 'Why re-run your evaluations before upgrading to a new model version?', options: ['Each version is trained differently and may behave differently on your prompts', 'Providers require it', 'Prices change', 'Tokens change colour'], answer: 0, explain: 'A prompt that worked may not work the same way.' }
    ],
    project: {
      id: 'tr-project',
      title: 'Pretrain a (very) small language model',
      instructions: `<p>Build a word-level <b>bigram</b> model: the simplest possible "pretraining". It learns, from text, how often each word follows each other word, and then generates text by always choosing the most likely next word.</p>
        <ul>
          <li><code>train(text)</code>: split on spaces and return an object mapping each word to an object of next-word counts, e.g. <code>{ the: { cat: 2, mat: 1 }, … }</code>.</li>
          <li><code>predict(model, word)</code>: the most frequent next word (ties: the one counted first), or <code>null</code> if the word was never followed by anything.</li>
          <li><code>generate(model, start, n)</code>: starting from <code>start</code>, add up to <code>n</code> predicted words (stop early at <code>null</code>). Return the words joined by spaces.</li>
        </ul>`,
      starter: `const TEXT = 'the cat sat on the mat . the cat ate the fish . the dog sat on the log .';

function train(text) {
}

function predict(model, word) {
}

function generate(model, start, n) {
}

const model = train(TEXT);
console.log(predict(model, 'the'));
console.log(generate(model, 'the', 6));`,
      solution: `const TEXT = 'the cat sat on the mat . the cat ate the fish . the dog sat on the log .';

function train(text) {
  const words = text.split(' ');
  const model = {};
  for (let i = 0; i < words.length - 1; i++) {
    const w = words[i], n = words[i + 1];
    model[w] = model[w] || {};
    model[w][n] = (model[w][n] || 0) + 1;
  }
  return model;
}

function predict(model, word) {
  const counts = model[word];
  if (!counts) return null;
  let best = null, bestN = 0;
  for (const [w, n] of Object.entries(counts)) if (n > bestN) { best = w; bestN = n; }
  return best;
}

function generate(model, start, n) {
  const out = [start];
  for (let i = 0; i < n; i++) {
    const next = predict(model, out[out.length - 1]);
    if (next === null) break;
    out.push(next);
  }
  return out.join(' ');
}

const model = train(TEXT);
console.log(predict(model, 'the'));
console.log(generate(model, 'the', 6));`,
      tests: `
        const m = train(TEXT);
        test('counts what follows "the"', () => assertEqual(m.the, { cat: 2, mat: 1, fish: 1, dog: 1, log: 1 }));
        test('counts what follows "sat"', () => assertEqual(m.sat, { on: 2 }));
        test('predicts the most likely word', () => assertEqual(predict(m, 'the'), 'cat'));
        test('ties go to the first counted', () => assertEqual(predict(m, 'cat'), 'sat'));
        test('unknown word', () => assertEqual(predict(m, 'zebra'), null));
        test('generates greedily', () => assertEqual(generate(m, 'the', 4), 'the cat sat on the'));
        test('stops when it runs out', () => assertEqual(generate(train('a b'), 'a', 5), 'a b'));
      `,
      hint: 'Object.entries keeps the order keys were first added, which gives you the tie-break for free.'
    }
  });
})();

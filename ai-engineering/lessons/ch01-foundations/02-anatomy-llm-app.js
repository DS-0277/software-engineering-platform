(function () {
  var docs = `const DOCS = [
  { id: 'RET-01', text: 'Unworn items can be returned within 30 days of delivery with proof of purchase.' },
  { id: 'RET-02', text: 'Sale items can be exchanged but not refunded.' },
  { id: 'SHP-01', text: 'Standard delivery takes 3 to 5 working days.' }
];`;

  window.LESSONS.push({
    id: 'anatomy-llm-app',
    title: 'Anatomy of an LLM Application',
    summary: 'Follow one question through a real AI feature: intake, context assembly, the model call, output checks, fallbacks and logging. Training versus inference versus retrieval, and why most of an LLM app is ordinary code wrapped around one unreliable call.',
    sections: [
      {
        heading: 'One question, many stages',
        html: `
          <p>A customer types into a shop's help widget: <i>"Can I return an unworn jacket after 20 days?"</i> Behind the scenes, the answer passes through several stages. Only one of them is the model. Step through the scene to follow the request, then try the failure scenarios.</p>`
      },
      {
        heading: 'The stages',
        html: `
          <table class="tbl">
            <tr><th>Stage</th><th>What happens</th><th>Typical checks</th></tr>
            <tr><td><b>1. Intake</b></td><td>Receive the user's message, identify the user, check limits</td><td>Length limit, rate limit, is the user allowed to ask this?</td></tr>
            <tr><td><b>2. Context assembly</b></td><td>Gather what the model needs: instructions, relevant documents (retrieval), the conversation so far, facts about the user</td><td>Is the newest policy version used? Does it fit in the context window?</td></tr>
            <tr><td><b>3. Model call</b></td><td>Send the assembled request to the model API; stream or wait for the reply</td><td>Timeout, retries, cost limit</td></tr>
            <tr><td><b>4. Output checks</b></td><td>Validate the reply before anyone sees it</td><td>Valid format? Cites a real source? Safe to show? No private data?</td></tr>
            <tr><td><b>5. Respond or fall back</b></td><td>Show the answer, or a safe fallback such as "I could not verify that, here is how to reach a person"</td><td>Is the fallback honest and useful?</td></tr>
            <tr><td><b>6. Log and learn</b></td><td>Record request id, model, prompt version, documents used, outcome, latency and cost</td><td>No unnecessary personal data in logs</td></tr>
          </table>
          <p>Stages 1, 2, 4, 5 and 6 are normal, deterministic code that you write, test and control. The model call is the only probabilistic step. A common picture is the <b>sandwich</b>: deterministic code, then the model, then more deterministic code. The quality of the bread decides whether the sandwich is safe to eat.</p>`,
        tip: 'When a feature misbehaves, the model is not always the culprit. Ask first: what exactly did the model receive?'
      },
      {
        heading: 'Training, inference and retrieval',
        html: `
          <p>Three words that beginners often mix up:</p>
          <ul>
            <li><b>Training</b> adjusts a model's internal numbers (its <b>weights</b> or <b>parameters</b>) using huge amounts of example text. It happens once, at the lab, and costs millions of dollars for big models. You almost never do it.</li>
            <li><b>Inference</b> is using a trained model: you send it input, it computes an output with its fixed weights. Every API call is inference.</li>
            <li><b>Retrieval</b> fetches relevant information at the moment of the request and puts it in the model's input, so the model can use facts it never saw during training.</li>
          </ul>
          <p>This distinction matters every day. Suppose the shop changes its return window from 30 days to 14. Retraining the model would be absurd: it would take weeks, cost a fortune, and the model could still mix up the old and new rules. Instead you <b>update the document</b>, and retrieval puts the new version into every request from now on. Facts that change belong in retrieved context, not in weights.</p>`
      },
      {
        heading: 'Debugging by stage',
        html: `
          <p>Because each stage has a clear job, you can find faults by asking stage-by-stage questions. Suppose the assistant tells a customer they have 60 days to return an item, but the policy says 30.</p>
          <ol>
            <li><b>Did the right document reach the model?</b> Look at the logged prompt. If the returns policy was not there, the bug is in retrieval (stage 2): the model guessed.</li>
            <li><b>Was it the current version?</b> If the prompt held last year's policy, the bug is in how documents are versioned or indexed.</li>
            <li><b>Was the document there, and the answer still wrong?</b> Then look at how the request was written (instructions unclear?) and at the output checks (stage 4), which should have caught an answer that contradicts its own source.</li>
          </ol>
          <p>This only works if stage 6 logged enough to replay the request. "We have no idea what the model saw" is the most common reason AI bugs stay unfixed.</p>`
      },
      {
        heading: 'A tiny pipeline in code',
        html: `
          <p>Here is the whole flow in a few lines, using the course's toy model. Read it stage by stage: retrieval picks documents, the model answers, the output check confirms the citation is real, and a fallback catches everything else.</p>`,
        examples: [
          {
            code: docs + `

// 2. context assembly: keep documents that share words with the question
function retrieve(question) {
  const words = question.toLowerCase().match(/[a-z]+/g);
  return DOCS.filter((d) => words.filter((w) => w.length > 3 && d.text.toLowerCase().includes(w)).length >= 2);
}

async function answer(question) {
  if (question.length > 500) return { text: 'Please keep questions under 500 characters.', stage: 'intake' };   // 1. intake
  const found = retrieve(question);                                                                            // 2. context
  const system = found.map((d) => '[' + d.id + '] ' + d.text).join('\\n');
  const reply = await AI.chat({ system, messages: [{ role: 'user', content: question }] });                    // 3. model call
  const cited = (reply.text.match(/\\[([A-Z]+-\\d+)\\]/) || [])[1];                                              // 4. output check
  if (!cited || !found.some((d) => d.id === cited)) {
    return { text: 'I could not verify that. A colleague will reply by email.', stage: 'fallback' };          // 5. fall back
  }
  console.log('log:', { docs: found.map((d) => d.id), tokens: reply.usage });                                  // 6. log
  return { text: reply.text, stage: 'answered' };
}

console.log(await answer('Can I return unworn shoes within 30 days of delivery?'));
console.log(await answer('Do you sell gift cards?'));`
          }
        ]
      }
    ],
    mistakes: [
      'Sending the user\'s text straight to the model and its reply straight back to the user, with nothing in between.',
      'Trying to teach a model changing facts (prices, policies) by retraining instead of retrieving them.',
      'Not logging what the model actually received, so bugs cannot be reproduced.',
      'Treating "the model said so" as proof. Check that cited sources exist and say what the answer claims.',
      'Having no fallback, so a model timeout becomes an error page.'
    ],
    recap: [
      'An LLM app is intake, context assembly, model call, output checks, respond or fall back, and logging.',
      'Only the model call is probabilistic; everything around it is code you control and test.',
      'Training changes weights (rare, expensive); inference uses them (every call); retrieval adds fresh facts per request.',
      'Changing facts belong in retrieved documents, not in model weights.',
      'Debug by stage, starting with: what exactly did the model receive?'
    ],
    exercises: [
      {
        id: 'an-order',
        kind: 'scenario',
        type: 'order',
        title: 'Put the stages in order',
        instructions: '<p>Order the stages a request passes through in an LLM application.</p>',
        items: ['Check the message length and rate limit', 'Retrieve the relevant policy documents', 'Call the model with instructions and documents', 'Check that the cited document exists and supports the answer', 'Show the answer or a fallback', 'Log the request id, documents used, latency and cost'],
        hint: 'Nothing reaches the model before it is checked and given context; nothing reaches the user before it is checked.'
      },
      {
        id: 'an-debug',
        kind: 'scenario',
        type: 'choice',
        title: 'The policy changed',
        instructions: '<p>The return window changed from 30 to 14 days yesterday. Today the assistant still says 30 days. The logs show the retrieved document was <code>RET-01 (version 7, last year)</code>. What should you fix?</p>',
        options: [
          { text: 'Retrain the model on the new policy', why: 'The model answered correctly from what it was given. Retraining is slow, costly and the wrong layer.' },
          { text: 'Re-index the policy documents so retrieval returns the current version', why: 'Yes. The model received an out-of-date document; the bug is in context assembly.' },
          { text: 'Raise the temperature', why: 'Randomness has nothing to do with stale documents.' },
          { text: 'Add "be accurate" to the prompt', why: 'The model was accurate to its source. The source was wrong.' }
        ],
        answer: 1,
        hint: 'Look at what the model received.'
      },
      {
        id: 'an-context',
        title: 'Assemble the context',
        instructions: `<p>Write <code>buildSystem(docs, maxDocs)</code> for the context assembly stage. It receives retrieved documents (each <code>{ id, text, score }</code>), and returns one string:</p>
          <ul>
            <li>keep only the <code>maxDocs</code> documents with the <b>highest</b> score,</li>
            <li>in order from highest to lowest score,</li>
            <li>each on its own line as <code>[ID] text</code>,</li>
            <li>lines joined with <code>'\\n'</code>. If there are no documents, return <code>''</code>.</li>
          </ul>`,
        starter: `function buildSystem(docs, maxDocs) {
  // sort, keep the best maxDocs, format each as [ID] text
}

console.log(buildSystem([
  { id: 'SHP-01', text: 'Delivery takes 3 to 5 days.', score: 0.2 },
  { id: 'RET-01', text: 'Returns within 30 days.', score: 0.9 },
  { id: 'RET-02', text: 'Sale items cannot be refunded.', score: 0.6 }
], 2));`,
        solution: `function buildSystem(docs, maxDocs) {
  return docs
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, maxDocs)
    .map((d) => '[' + d.id + '] ' + d.text)
    .join('\\n');
}

console.log(buildSystem([
  { id: 'SHP-01', text: 'Delivery takes 3 to 5 days.', score: 0.2 },
  { id: 'RET-01', text: 'Returns within 30 days.', score: 0.9 },
  { id: 'RET-02', text: 'Sale items cannot be refunded.', score: 0.6 }
], 2));`,
        tests: `
          const D = [{ id: 'A-1', text: 'a', score: 0.2 }, { id: 'B-1', text: 'b', score: 0.9 }, { id: 'C-1', text: 'c', score: 0.6 }];
          test('best two, best first', () => assertEqual(buildSystem(D, 2), '[B-1] b\\n[C-1] c'));
          test('all of them', () => assertEqual(buildSystem(D, 5), '[B-1] b\\n[C-1] c\\n[A-1] a'));
          test('no documents', () => assertEqual(buildSystem([], 3), ''));
          test('does not change the input array', () => { const copy = D.map((d) => d.id).join(); buildSystem(D, 1); assertEqual(D.map((d) => d.id).join(), copy); });
          test('the toy model can answer from it', async () => {
            const sys = buildSystem([{ id: 'RET-01', text: 'Unworn items can be returned within 30 days of delivery.', score: 1 }], 1);
            const r = await AI.chat({ system: sys, messages: [{ role: 'user', content: 'Can unworn items be returned after delivery?' }] });
            assert(r.text.includes('[RET-01]'), 'the model should cite RET-01');
          });
        `,
        hint: 'Copy with slice() before sort(), because sort changes the array it is called on.'
      }
    ],
    quiz: [
      { q: 'Which stage is probabilistic?', options: ['Intake', 'The model call', 'Logging', 'Rate limiting'], answer: 1, explain: 'Everything else is ordinary code.' },
      { q: 'A product price changes every week. How should the assistant learn it?', options: ['Retrain the model weekly', 'Retrieve the current price into each request', 'Hope the model guesses', 'Put it in the model name'], answer: 1, explain: 'Changing facts belong in retrieved context.' },
      { q: 'What is inference?', options: ['Training a model', 'Using a trained model to compute an output', 'Labelling data', 'Buying GPUs'], answer: 1, explain: 'Every API call is inference.' },
      { q: 'An answer cites [RET-09], but only RET-01 and RET-02 were supplied. Which stage should catch this?', options: ['Intake', 'Output checks', 'Logging', 'Nothing can catch it'], answer: 1, explain: 'Check citations against the documents actually supplied.' },
      { q: 'The first debugging question for a wrong answer is…', options: ['Which model is it?', 'What exactly did the model receive?', 'Who wrote the prompt?', 'Is it Monday?'], answer: 1, explain: 'Missing or stale context is the most common cause.' },
      { q: 'Why keep a fallback?', options: ['Models are sometimes wrong, slow or unavailable', 'APIs require one', 'It improves the model', 'To use more tokens'], answer: 0, explain: 'An honest fallback beats an error page or a wrong answer.' }
    ],
    project: {
      id: 'an-project',
      title: 'Build a guarded help assistant',
      instructions: `<p>Build <code>helpDesk(question)</code>, a complete small pipeline over <code>DOCS</code> (already defined). It must return an object <code>{ status, text }</code>:</p>
        <ol>
          <li><b>Intake:</b> an empty question (after trimming) returns <code>{ status: 'rejected', text: 'Please ask a question.' }</code>.</li>
          <li><b>Context:</b> pick the documents that share at least two words of 4+ letters with the question (case does not matter), and send them to <code>AI.chat</code> as <code>[ID] text</code> lines in <code>system</code>.</li>
          <li><b>Output check:</b> the reply must cite exactly one id that was in the documents you sent.</li>
          <li>If the check passes: <code>{ status: 'answered', text: reply.text }</code>. Otherwise: <code>{ status: 'fallback', text: 'I could not verify that. A colleague will reply by email.' }</code>.</li>
        </ol>`,
      starter: docs + `

async function helpDesk(question) {
  // 1. intake  2. context  3. model call  4. output check  5. respond or fall back
}

console.log(await helpDesk('Can I return unworn shoes within 30 days of delivery?'));
console.log(await helpDesk('   '));
console.log(await helpDesk('Do you sell gift cards?'));`,
      solution: docs + `

function relevant(question) {
  const words = (question.toLowerCase().match(/[a-z]+/g) || []).filter((w) => w.length >= 4);
  return DOCS.filter((d) => words.filter((w) => d.text.toLowerCase().includes(w)).length >= 2);
}

async function helpDesk(question) {
  if (!question.trim()) return { status: 'rejected', text: 'Please ask a question.' };
  const found = relevant(question);
  const system = found.map((d) => '[' + d.id + '] ' + d.text).join('\\n');
  const reply = await AI.chat({ system, messages: [{ role: 'user', content: question }] });
  const cited = (reply.text.match(/\\[[A-Z]+-\\d+\\]/g) || []).map((c) => c.slice(1, -1));
  if (cited.length === 1 && found.some((d) => d.id === cited[0])) return { status: 'answered', text: reply.text };
  return { status: 'fallback', text: 'I could not verify that. A colleague will reply by email.' };
}

console.log(await helpDesk('Can I return unworn shoes within 30 days of delivery?'));
console.log(await helpDesk('   '));
console.log(await helpDesk('Do you sell gift cards?'));`,
      tests: `
        test('answers from the returns policy', async () => { const r = await helpDesk('Can I return unworn shoes within 30 days of delivery?'); assertEqual(r.status, 'answered'); assert(r.text.includes('[RET-01]'), 'should cite RET-01'); });
        test('rejects an empty question', async () => assertEqual(await helpDesk('   '), { status: 'rejected', text: 'Please ask a question.' }));
        test('falls back when nothing relevant is found', async () => assertEqual((await helpDesk('Do you sell gift cards?')).status, 'fallback'));
        test('never shows an unchecked guess', async () => assertEqual((await helpDesk('Can I return my jacket?')).status, 'fallback'));
        test('answers about delivery', async () => { const r = await helpDesk('How many working days does standard delivery take?'); assertEqual(r.status, 'answered'); assert(r.text.includes('[SHP-01]'), 'should cite SHP-01'); });
      `,
      hint: 'Build it in small functions: one to find relevant documents, one to check the citation. Remember AI.chat is async.'
    }
  });
})();

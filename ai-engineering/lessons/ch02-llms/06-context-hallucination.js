(function () {
  var convo = `const SYSTEM = { role: 'system', content: 'You are a helpful cooking assistant. Answer briefly.' };
const HISTORY = [
  { role: 'user', content: 'I want to bake bread this weekend.' },
  { role: 'assistant', content: 'Great idea! Do you want a quick bread or a slow sourdough?' },
  { role: 'user', content: 'Quick, please. I only have flour, water, salt and yeast.' },
  { role: 'assistant', content: 'Then make a simple yeast loaf: mix, knead ten minutes, rise one hour, bake forty minutes.' },
  { role: 'user', content: 'How hot should the oven be?' }
];
const tokensOf = (m) => AI.countTokens(m.content) + 4;   // about 4 extra tokens per message for the role markers`;

  window.LESSONS.push({
    id: 'context-hallucination',
    title: 'Context Windows and Hallucination',
    summary: 'The context window is everything the model can see in one request, measured in tokens. What fills it, what happens when it is full, why long context is not perfect memory, why models invent facts, and the engineering habits that reduce hallucination.',
    sections: [
      {
        heading: 'The model only knows what is in the window',
        html: `
          <p>A model has no memory between requests. Every call starts fresh: the model sees exactly the tokens you send in that request, plus whatever it learned in training, and nothing else. The maximum number of tokens one request can hold, <b>input and output together</b>, is the <b>context window</b>.</p>
          <p>Windows have grown fast: from about 2,000 tokens in early models to 128,000, and up to a million or more today. A million tokens is several thick novels. But the window is still finite, every token in it costs money and time, and it fills up faster than you would think, because it holds much more than the user's question:</p>
          <ul>
            <li>the <b>system prompt</b> (instructions, rules, examples),</li>
            <li>the <b>conversation history</b>: every earlier message, re-sent each turn,</li>
            <li><b>retrieved documents</b> and <b>tool results</b>,</li>
            <li>room reserved for the <b>output</b>, including a reasoning model's thinking.</li>
          </ul>
          <p>Watch a conversation fill a window in the widget below, and try the strategies for keeping it under the limit.</p>`
      },
      {
        heading: 'When the window is full',
        html: `
          <p>If a request does not fit, the API returns an error. Some chat products silently drop the oldest messages instead, which is why long chats "forget" what you said at the start. As the engineer, you decide what happens. The common strategies:</p>
          <table class="tbl">
            <tr><th>Strategy</th><th>How</th><th>Trade-off</th></tr>
            <tr><td><b>Sliding window</b></td><td>Keep the system prompt and the most recent N turns</td><td>Simple; forgets early details</td></tr>
            <tr><td><b>Summarise</b></td><td>Replace old turns with a short summary written by a model</td><td>Keeps the gist; costs an extra call; details can be lost or distorted</td></tr>
            <tr><td><b>Retrieve</b></td><td>Store old turns and facts; fetch only the relevant ones each turn</td><td>Scales to very long histories; needs a retrieval system (Chapters 5 and 6)</td></tr>
            <tr><td><b>Pin</b></td><td>Always keep key facts (the user's name, the order number) in the prompt</td><td>Cheap and reliable for a few facts</td></tr>
          </table>
          <p>Whatever you choose, always <b>reserve room for the answer</b>. If the window is 8,000 tokens and the input is 7,900, the model has 100 tokens to answer and will be cut off.</p>`,
        examples: [
          {
            code: convo + `

const all = [SYSTEM, ...HISTORY];
let total = 0;
for (const m of all) {
  total += tokensOf(m);
  console.log(m.role.padEnd(9), String(tokensOf(m)).padStart(3), 'tokens   running total', total);
}
console.log('Every new turn re-sends all of this.');`
          }
        ]
      },
      {
        heading: 'Long context is not perfect memory',
        html: `
          <p>A model that <i>accepts</i> a million tokens does not use all of them equally well. Several effects are well documented:</p>
          <ul>
            <li><b>Lost in the middle.</b> Models tend to use information at the start and end of a long context more reliably than information buried in the middle.</li>
            <li><b>Distractors.</b> Irrelevant or near-duplicate passages compete for attention and can pull the answer off course. More documents is not always better.</li>
            <li><b>Effective length.</b> Accuracy on tasks that need many facts from across the whole context often drops well before the advertised limit.</li>
            <li><b>Cost and latency.</b> A 500,000-token prompt costs real money on every call, and takes noticeably longer to start answering.</li>
          </ul>
          <p>The practical rule: <b>send the right context, not all of it</b>. Retrieve the few most relevant passages, put the most important material near the start or end, and test with your real documents rather than trusting the context limit on the model card.</p>`
      },
      {
        heading: 'Why models hallucinate',
        html: `
          <p>A <b>hallucination</b> is output that sounds confident and plausible but is false or unsupported: an invented statistic, a fake citation, a function that does not exist in the library, a policy the company never had. Once you know how models are trained, it is not surprising:</p>
          <ul>
            <li><b>The model generates likely text, not checked facts.</b> If the answer is not in the context and was rare in training data, the most "likely-sounding" continuation may simply be made up.</li>
            <li><b>It has gaps and a cutoff.</b> It does not know your internal documents or recent events, but the request still asks for an answer.</li>
            <li><b>Training rewarded answering.</b> Confident answers were often preferred over "I don't know", so the habit of guessing is built in, although newer models are better at admitting uncertainty.</li>
            <li><b>Pressure from the prompt.</b> "Give me five sources" pushes it to produce five, whether or not five real ones exist. Leading questions invite agreement (sycophancy).</li>
          </ul>`
      },
      {
        heading: 'Reducing hallucination',
        html: `
          <p>You cannot switch hallucination off, but you can make it rare and catch most of what remains. These habits appear in every later chapter:</p>
          <ol>
            <li><b>Ground the answer.</b> Put the relevant source text in the context (retrieval) and instruct the model to answer only from it.</li>
            <li><b>Make "I don't know" an acceptable answer.</b> Say so explicitly in the instructions, and give a fallback path in the product.</li>
            <li><b>Ask for citations, then verify them</b> in code: does the cited document exist, and does it contain the claim?</li>
            <li><b>Use tools for facts and maths.</b> Look prices up in a database, compute totals in code, call a search API for current events.</li>
            <li><b>Narrow the task.</b> Extraction from a given document hallucinates far less than open-ended questions.</li>
            <li><b>Lower the temperature</b> for factual tasks.</li>
            <li><b>Measure it.</b> Include unanswerable questions in your test set and check the model declines them (Chapter 9).</li>
          </ol>`,
        tip: 'The toy kit\'s AI.chat shows both behaviours: with no documents it confidently says "60 days"; with documents but no match it says it could not find the answer. Your instructions and checks decide which one users see.'
      }
    ],
    mistakes: [
      'Assuming the model remembers earlier conversations. Only what you send in this request exists.',
      'Filling a huge context window "just in case": it costs more and can make answers worse.',
      'Forgetting to reserve output tokens, so answers are cut off.',
      'Treating fluent, confident output as evidence that it is true.',
      'Asking for citations and never checking them.'
    ],
    recap: [
      'The context window is everything the model sees in one request, input and output, measured in tokens.',
      'System prompt, history, documents and tool results all compete for it; history is re-sent every turn.',
      'When it fills up: sliding window, summarise, retrieve or pin; always reserve room for the answer.',
      'Long context is not perfect memory: middle content, distractors and length all hurt accuracy.',
      'Hallucination comes from likely-text generation; reduce it with grounding, permission to abstain, verified citations, tools and measurement.'
    ],
    exercises: [
      {
        id: 'ch-turns',
        kind: 'estimate',
        title: 'How many turns fit?',
        instructions: '<p>A chat feature uses a model with a <b>16,000-token</b> window. The system prompt is <b>2,000</b> tokens, you reserve <b>1,000</b> tokens for the answer, and each past turn (a user message plus the assistant\'s reply) averages <b>650</b> tokens. How many complete past turns fit?</p>',
        answer: 20,
        range: [20, 20],
        unit: 'turns',
        steps: '16,000 − 2,000 − 1,000 = 13,000 tokens for history. 13,000 ÷ 650 = <b>20 turns</b>. On turn 21 you need a strategy: drop, summarise or retrieve.',
        hint: 'Subtract the fixed parts, then divide.'
      },
      {
        id: 'ch-fix',
        kind: 'scenario',
        type: 'choice',
        title: 'The invented clause',
        instructions: '<p>A contract assistant is asked "Does this contract allow early termination?" It answers "Yes, under clause 14.2, with 30 days\' notice." The contract has no clause 14.2. The contract text <i>was</i> in the context. Which change helps most?</p>',
        options: [
          { text: 'Raise the temperature so it considers more options', why: 'More randomness makes invention more likely, not less.' },
          { text: 'Instruct it to quote the exact clause text it relies on (or say it found none), and check in code that the quote appears in the contract', why: 'Yes. Grounding plus a verifiable quote turns a silent invention into a caught error.' },
          { text: 'Add more contracts to the context for reference', why: 'More distractors, more confusion.' },
          { text: 'Tell users the assistant is sometimes wrong', why: 'Honest, but it fixes nothing.' }
        ],
        answer: 1,
        hint: 'Make the claim checkable.'
      },
      {
        id: 'ch-fit',
        title: 'Fit the conversation into the window',
        instructions: `<p>Write <code>fitToWindow(messages, limit, reserve)</code>. The first message is always the system message and must be kept. Using <code>tokensOf(message)</code> (given), keep the system message plus <b>as many of the most recent</b> other messages as fit, so that their total plus <code>reserve</code> is at most <code>limit</code>. Return the kept messages in their original order. You may not skip a message in the middle: once one does not fit, everything older is dropped too.</p>`,
        starter: convo + `

function fitToWindow(messages, limit, reserve) {
}

const kept = fitToWindow([SYSTEM, ...HISTORY], 120, 40);
console.log(kept.map((m) => m.role + ': ' + m.content.slice(0, 30)));`,
        solution: convo + `

function fitToWindow(messages, limit, reserve) {
  const [system, ...rest] = messages;
  let used = tokensOf(system) + reserve;
  const kept = [];
  for (let i = rest.length - 1; i >= 0; i--) {
    const t = tokensOf(rest[i]);
    if (used + t > limit) break;
    used += t;
    kept.unshift(rest[i]);
  }
  return [system, ...kept];
}

const kept = fitToWindow([SYSTEM, ...HISTORY], 120, 40);
console.log(kept.map((m) => m.role + ': ' + m.content.slice(0, 30)));`,
        tests: `
          const all = [SYSTEM, ...HISTORY];
          const total = (ms) => ms.reduce((s, m) => s + tokensOf(m), 0);
          test('everything fits in a big window', () => assertEqual(fitToWindow(all, 10000, 500).length, 6));
          test('the system message is always kept', () => assertEqual(fitToWindow(all, 10, 0)[0], SYSTEM));
          test('keeps the newest messages', () => { const k = fitToWindow(all, 120, 40); assertEqual(k[k.length - 1], HISTORY[4]); });
          test('stays within the limit', () => { const k = fitToWindow(all, 120, 40); assert(total(k) + 40 <= 120, 'over the limit: ' + (total(k) + 40)); });
          test('no gaps: kept messages are the most recent ones in a row', () => { const k = fitToWindow(all, 120, 40).slice(1); const start = HISTORY.indexOf(k[0]); assertEqual(k, HISTORY.slice(start)); });
          test('drops older messages when the window shrinks', () => assert(fitToWindow(all, 90, 40).length < fitToWindow(all, 200, 40).length, 'a smaller window should keep fewer'));
        `,
        hint: 'Walk backwards from the newest message, adding while there is room; stop at the first one that does not fit.'
      }
    ],
    quiz: [
      { q: 'What does the context window limit?', options: ['The number of users', 'The total tokens of one request: input plus output', 'The model\'s training data', 'The number of API keys'], answer: 1, explain: 'Everything the model sees and writes in one call.' },
      { q: 'In a chat, earlier messages are…', options: ['Remembered by the model automatically', 'Re-sent in every request by your application', 'Stored in the model\'s weights', 'Deleted after each turn'], answer: 1, explain: 'Models have no memory between calls.' },
      { q: '"Lost in the middle" means…', options: ['Information in the middle of a long context is used less reliably', 'Tokens disappear', 'The model forgets its instructions', 'The middle layers are broken'], answer: 0, explain: 'Put key information near the start or end.' },
      { q: 'Why do models hallucinate?', options: ['They generate likely text and were often rewarded for answering confidently', 'They are lying on purpose', 'They are out of memory', 'Hallucination only happens at temperature 2'], answer: 0, explain: 'Plausible is not the same as true.' },
      { q: 'Which most reliably reduces invented facts in answers about your documents?', options: ['Grounding in retrieved text plus verified citations', 'A longer system prompt', 'A higher temperature', 'Asking the model to be honest'], answer: 0, explain: 'Give it the facts, then check its claims.' },
      { q: 'Why reserve output tokens?', options: ['Otherwise a nearly full window leaves no room for the answer', 'Providers charge for it', 'To make prompts shorter', 'It speeds up the tokenizer'], answer: 0, explain: 'Input and output share the window.' }
    ],
    project: {
      id: 'ch-project',
      title: 'A memory manager for a chat assistant',
      instructions: `<p>Build <code>buildRequest(state, newMessage, limit, reserve)</code> for a long-running chat. <code>state</code> is <code>{ system, pinned, history }</code>: the system message, an array of pinned facts (strings) and the history of messages. It must:</p>
        <ol>
          <li>Make a system message whose content is the original system content, plus, if there are pinned facts, a line <code>'Facts: '</code> followed by the facts joined with <code>'; '</code> (separated from the system text by <code>'\\n'</code>).</li>
          <li>Add the new user message <code>{ role: 'user', content: newMessage }</code> at the end. It must always be kept.</li>
          <li>Keep as many of the most recent history messages as fit (no gaps), so the total of all messages (by <code>tokensOf</code>) plus <code>reserve</code> is at most <code>limit</code>.</li>
          <li>Return <code>{ messages, dropped }</code>, where <code>dropped</code> is how many history messages were left out.</li>
        </ol>`,
      starter: convo + `

function buildRequest(state, newMessage, limit, reserve) {
}

const state = { system: SYSTEM, pinned: ['User is vegetarian', 'Oven is fan-assisted'], history: HISTORY };
const req = buildRequest(state, 'And how long should it cool?', 150, 50);
console.log(req.dropped, req.messages.map((m) => m.role));
console.log(req.messages[0].content);`,
      solution: convo + `

function buildRequest(state, newMessage, limit, reserve) {
  const facts = state.pinned.length ? '\\nFacts: ' + state.pinned.join('; ') : '';
  const system = { role: 'system', content: state.system.content + facts };
  const user = { role: 'user', content: newMessage };
  let used = tokensOf(system) + tokensOf(user) + reserve;
  const kept = [];
  for (let i = state.history.length - 1; i >= 0; i--) {
    const t = tokensOf(state.history[i]);
    if (used + t > limit) break;
    used += t;
    kept.unshift(state.history[i]);
  }
  return { messages: [system, ...kept, user], dropped: state.history.length - kept.length };
}

const state = { system: SYSTEM, pinned: ['User is vegetarian', 'Oven is fan-assisted'], history: HISTORY };
const req = buildRequest(state, 'And how long should it cool?', 150, 50);
console.log(req.dropped, req.messages.map((m) => m.role));
console.log(req.messages[0].content);`,
      tests: `
        const total = (ms) => ms.reduce((s, m) => s + tokensOf(m), 0);
        const state = { system: SYSTEM, pinned: ['User is vegetarian', 'Oven is fan-assisted'], history: HISTORY };
        test('pinned facts go into the system message', () => assertEqual(buildRequest(state, 'Hi', 10000, 0).messages[0].content, SYSTEM.content + '\\nFacts: User is vegetarian; Oven is fan-assisted'));
        test('no facts, no Facts line', () => assertEqual(buildRequest({ system: SYSTEM, pinned: [], history: [] }, 'Hi', 1000, 0).messages[0].content, SYSTEM.content));
        test('the new message is last', () => { const r = buildRequest(state, 'And how long should it cool?', 150, 50); assertEqual(r.messages[r.messages.length - 1], { role: 'user', content: 'And how long should it cool?' }); });
        test('stays within the limit and counts what it dropped', () => { const r = buildRequest(state, 'And how long should it cool?', 150, 50); assert(total(r.messages) + 50 <= 150, 'too big'); assertEqual(r.dropped + r.messages.length - 2, HISTORY.length); assert(r.dropped > 0, 'should drop something'); });
        test('keeps everything when there is room', () => assertEqual(buildRequest(state, 'Hi', 10000, 100).dropped, 0));
        test('does not change the original system message', () => { buildRequest(state, 'Hi', 1000, 0); assertEqual(SYSTEM.content, 'You are a helpful cooking assistant. Answer briefly.'); });
      `,
      hint: 'Build the system and user messages first, count them and the reserve, then fill the rest of the budget from the newest history backwards.'
    }
  });
})();

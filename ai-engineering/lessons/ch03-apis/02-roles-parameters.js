(function () {
  window.LESSONS.push({
    id: 'roles-parameters',
    title: 'Roles and Parameters',
    summary: 'The three roles (system, user, assistant) and what each is for, multi-turn conversations, prefilling the assistant\'s answer, and the generation parameters you can set on a request: temperature, top-p, max tokens, stop sequences and seeds. Which ones to touch, and which to leave alone.',
    sections: [
      {
        heading: 'Three roles',
        html: `
          <p>Every message in a request has a <b>role</b>, and models are trained to treat each role differently:</p>
          <table class="tbl">
            <tr><th>Role</th><th>Who writes it</th><th>What it is for</th></tr>
            <tr><td><b>system</b></td><td>You, the developer</td><td>Standing instructions for the whole conversation: who the assistant is, rules, tone, output format, background facts. Models give it high priority.</td></tr>
            <tr><td><b>user</b></td><td>The end user (or your code acting for them)</td><td>Questions, requests, pasted documents.</td></tr>
            <tr><td><b>assistant</b></td><td>The model (or you, to show an example)</td><td>The model's earlier replies, sent back so it sees the conversation.</td></tr>
          </table>
          <p>The split matters for <b>safety</b> as well as clarity. Put your rules in the system prompt and the user's words in user messages, and never paste user input into the system prompt. Models are trained to follow the system prompt over conflicting user requests, though not perfectly, as the Safety chapter shows.</p>
          <p>Messages usually <b>alternate</b> user, assistant, user… and end with a user message. Many APIs reject two messages of the same role in a row, so merge them first.</p>`
      },
      {
        heading: 'Writing the assistant\'s lines yourself',
        html: `
          <p>The assistant role is not only for real replies. Two useful tricks:</p>
          <ul>
            <li><b>Few-shot examples as fake turns.</b> Add a pair of user and assistant messages showing an example question and the exact answer style you want, before the real question. (Chapter 4 covers examples in depth.)</li>
            <li><b>Prefill.</b> Some APIs let the last message be a partial <code>assistant</code> message, such as <code>{"</code> or <code>Answer:</code>. The model continues from there, which forces a format or skips a preamble. Not every API or model supports this; structured output options (Chapter 4) are the more robust way to force JSON.</li>
          </ul>
          <p>The widget below shows a conversation growing turn by turn. Watch which messages are sent and how the input grows.</p>`
      },
      {
        heading: 'The generation parameters',
        html: `
          <table class="tbl">
            <tr><th>Parameter</th><th>What it does</th><th>Typical setting</th></tr>
            <tr><td><code>max_tokens</code></td><td>Cap on output tokens</td><td>Comfortably above the longest answer you expect</td></tr>
            <tr><td><code>temperature</code></td><td>Randomness of sampling (Lesson 2.5)</td><td>0 to 0.3 for extraction and classification; 0.7 to 1 for writing</td></tr>
            <tr><td><code>top_p</code></td><td>Keep only the most likely tokens up to this total probability</td><td>Leave at the default; change temperature <b>or</b> top_p, not both</td></tr>
            <tr><td><code>stop</code> sequences</td><td>Strings that end generation as soon as they appear</td><td>End markers like <code>&lt;/answer&gt;</code> or <code>\\n\\nUser:</code></td></tr>
            <tr><td><code>seed</code></td><td>Asks for repeatable sampling (where supported)</td><td>For tests and debugging; repeatability is best-effort, not guaranteed</td></tr>
          </table>
          <p>Reasoning models often <b>ignore or reject</b> sampling parameters such as temperature, and replace them with their own controls, like a thinking budget or an effort level. Always read the model's documentation for what it accepts.</p>`,
        tip: 'Defaults are chosen by the provider to work well. Change one parameter at a time, and only when your evaluation shows it helps.'
      },
      {
        heading: 'Stop sequences in practice',
        html: `
          <p>A stop sequence ends the output the moment the model writes it, and the stop sequence itself is usually <b>not</b> included in the text. The stop reason becomes <code>stop_sequence</code>. Uses:</p>
          <ul>
            <li>Stop after one item: ask for a list item and stop at <code>\\n</code>.</li>
            <li>Stop at a closing tag: ask the model to write <code>&lt;answer&gt;…&lt;/answer&gt;</code> and stop at <code>&lt;/answer&gt;</code>, saving tokens it would spend on chatter afterwards.</li>
            <li>Stop a base model from inventing the next user turn.</li>
          </ul>`,
        examples: [
          {
            code: `// What a provider does with stop sequences, in a few lines:
function applyStop(text, stops) {
  let cut = text.length, hit = null;
  for (const s of stops) {
    const i = text.indexOf(s);
    if (i !== -1 && i < cut) { cut = i; hit = s; }
  }
  return { text: text.slice(0, cut), stopReason: hit ? 'stop_sequence' : 'end_turn' };
}
console.log(applyStop('<answer>30 days</answer> Hope this helps!', ['</answer>']));
console.log(applyStop('Just an answer.', ['</answer>']));`
          }
        ]
      },
      {
        heading: 'Choosing settings by task',
        html: `
          <ul>
            <li><b>Classify, extract, route:</b> temperature 0, a small max_tokens, a strict output format. You want the same answer every time.</li>
            <li><b>Answer questions from documents:</b> low temperature (0 to 0.3); max_tokens with room for citations.</li>
            <li><b>Write, brainstorm, rephrase:</b> temperature around 0.7 to 1. Ask for several options in one call, or make several calls.</li>
            <li><b>Code:</b> low temperature, generous max_tokens; consider a reasoning model for hard problems.</li>
          </ul>
          <p>Store these settings <b>with</b> the prompt, as one versioned configuration (Lesson 4.6), so a change to either is visible and testable.</p>`
      }
    ],
    mistakes: [
      'Pasting user text into the system prompt, giving it the authority of your own instructions.',
      'Sending two user messages in a row, which some APIs reject.',
      'Tuning temperature and top_p at the same time.',
      'Setting temperature on a reasoning model that ignores or rejects it.',
      'Expecting a seed to make output perfectly repeatable.'
    ],
    recap: [
      'System holds your standing instructions; user holds the user\'s input; assistant holds the model\'s replies or your examples.',
      'Messages alternate and end with a user message (or a prefill, where supported).',
      'Low temperature for extraction and classification, higher for creative writing; change temperature or top_p, not both.',
      'Stop sequences end output early and cleanly; max_tokens is a safety cap.',
      'Keep parameters with the prompt as one versioned config, and check the model\'s docs for what it accepts.'
    ],
    exercises: [
      {
        id: 'rp-role',
        kind: 'scenario',
        type: 'sort',
        title: 'Which role?',
        instructions: '<p>Where does each piece of text belong in a request for a support assistant?</p>',
        buckets: ['system', 'user', 'assistant'],
        items: [
          { text: '"You are Ava, the support assistant for Oak & Linen. Never promise refunds over £200."', bucket: 'system', why: 'Standing rules and identity.' },
          { text: '"My order 4412 hasn\'t arrived."', bucket: 'user', why: 'The customer\'s words.' },
          { text: 'The model\'s previous reply: "Sorry to hear that! Let me check."', bucket: 'assistant', why: 'Earlier model turns go back as assistant messages.' },
          { text: '"Reply in British English, in at most three sentences."', bucket: 'system', why: 'Format rules for every turn.' },
          { text: 'A screenshot the customer uploaded', bucket: 'user', why: 'Input from the user.' },
          { text: 'An example answer you wrote to show the ideal style', bucket: 'assistant', why: 'A few-shot example: a fake assistant turn after a fake user turn.' }
        ],
        hint: 'Who wrote it, and does it apply to every turn?'
      },
      {
        id: 'rp-settings',
        kind: 'scenario',
        type: 'choice',
        title: 'Settings for a router',
        instructions: '<p>A model reads each support email and must reply with exactly one of <code>billing</code>, <code>delivery</code>, <code>returns</code>, <code>other</code>. Which settings fit best?</p>',
        options: [
          { text: 'temperature 1.0, max_tokens 1000', why: 'Randomness and room for chatter are the opposite of what a router needs.' },
          { text: 'temperature 0, max_tokens 5, and validate the answer is one of the four labels', why: 'Yes. Deterministic, tiny output, and a code check for anything unexpected.' },
          { text: 'temperature 0.7, top_p 0.5', why: 'Mixing both knobs with randomness on a classification task.' },
          { text: 'Leave everything default and trust the output', why: 'Always validate a classifier\'s label in code.' }
        ],
        answer: 1,
        hint: 'One short label, the same each time.'
      },
      {
        id: 'rp-alternate',
        title: 'Make messages alternate',
        instructions: `<p>Some APIs reject two messages with the same role in a row. Write <code>normalise(messages)</code> that merges consecutive messages with the same role into one, joining their contents with <code>'\\n\\n'</code>. It should also drop messages whose content is empty or only spaces. Return a new array; do not change the input.</p>`,
        starter: `function normalise(messages) {
}

console.log(normalise([
  { role: 'user', content: 'Hi' },
  { role: 'user', content: 'Are you there?' },
  { role: 'assistant', content: 'Yes!' },
  { role: 'user', content: '   ' },
  { role: 'user', content: 'Great.' }
]));`,
        solution: `function normalise(messages) {
  const out = [];
  for (const m of messages) {
    if (!m.content || !m.content.trim()) continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += '\\n\\n' + m.content;
    else out.push({ role: m.role, content: m.content });
  }
  return out;
}

console.log(normalise([
  { role: 'user', content: 'Hi' },
  { role: 'user', content: 'Are you there?' },
  { role: 'assistant', content: 'Yes!' },
  { role: 'user', content: '   ' },
  { role: 'user', content: 'Great.' }
]));`,
        tests: `
          const input = [{ role: 'user', content: 'Hi' }, { role: 'user', content: 'Are you there?' }, { role: 'assistant', content: 'Yes!' }, { role: 'user', content: '   ' }, { role: 'user', content: 'Great.' }];
          test('merges same-role neighbours', () => assertEqual(normalise(input), [{ role: 'user', content: 'Hi\\n\\nAre you there?' }, { role: 'assistant', content: 'Yes!' }, { role: 'user', content: 'Great.' }]));
          test('does not change the input', () => { normalise(input); assertEqual(input[0], { role: 'user', content: 'Hi' }); });
          test('an empty list stays empty', () => assertEqual(normalise([]), []));
          test('already alternating is unchanged', () => { const ok = [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }]; assertEqual(normalise(ok), ok); });
          test('drops empty messages between same roles', () => assertEqual(normalise([{ role: 'user', content: 'a' }, { role: 'assistant', content: '' }, { role: 'user', content: 'b' }]), [{ role: 'user', content: 'a\\n\\nb' }]));
        `,
        hint: 'Skip empty ones first; then either append to the last message (same role) or push a copy.'
      }
    ],
    quiz: [
      { q: 'Where should "Never discuss competitors\' prices" go?', options: ['The system prompt', 'A user message', 'An assistant message', 'The stop sequence'], answer: 0, explain: 'Standing rules belong in the system prompt.' },
      { q: 'Why not paste user input into the system prompt?', options: ['It would get the authority of your own instructions', 'It is slower', 'It costs more', 'The API forbids it'], answer: 0, explain: 'Keep the trust boundary clear.' },
      { q: 'Best temperature for extracting dates from invoices?', options: ['0 or close to it', '1.0', '1.5', 'It does not matter'], answer: 0, explain: 'You want the same, most likely answer each time.' },
      { q: 'A stop sequence "</answer>" is hit. The returned text…', options: ['Usually ends just before "</answer>"', 'Includes everything the model would have written', 'Is empty', 'Repeats the tag twice'], answer: 0, explain: 'Generation stops at the sequence.' },
      { q: 'What does a seed give you?', options: ['Best-effort repeatability for tests and debugging', 'Guaranteed identical output forever', 'Lower cost', 'Better quality'], answer: 0, explain: 'Repeatability is not guaranteed across model updates or hardware.' },
      { q: 'A reasoning model rejects your temperature setting. Why?', options: ['Many reasoning models control sampling themselves and use other settings, like a thinking budget', 'The key is wrong', 'Temperature must be negative', 'It is a bug'], answer: 0, explain: 'Check each model\'s supported parameters.' }
    ],
    project: {
      id: 'rp-project',
      title: 'Task presets',
      instructions: `<p>Teams keep generation settings per task. Write <code>buildRequest(task, system, messages)</code> using the presets below, and validate the input:</p>
        <ul>
          <li><code>classify</code>: temperature 0, maxTokens 10, stop <code>['\\n']</code></li>
          <li><code>answer</code>: temperature 0.2, maxTokens 600, stop <code>[]</code></li>
          <li><code>write</code>: temperature 0.9, maxTokens 1200, stop <code>[]</code></li>
        </ul>
        <p>Return <code>{ model: 'balanced-m', system, messages, temperature, maxTokens, stop }</code>. Throw an <code>Error</code> if the task is unknown, if <code>messages</code> is empty, or if the last message is not from the <code>user</code>.</p>`,
      starter: `function buildRequest(task, system, messages) {
}

console.log(buildRequest('classify', 'Label the email.', [{ role: 'user', content: 'Where is my parcel?' }]));`,
      solution: `const PRESETS = {
  classify: { temperature: 0, maxTokens: 10, stop: ['\\n'] },
  answer: { temperature: 0.2, maxTokens: 600, stop: [] },
  write: { temperature: 0.9, maxTokens: 1200, stop: [] }
};

function buildRequest(task, system, messages) {
  const p = PRESETS[task];
  if (!p) throw new Error('unknown task: ' + task);
  if (!messages || !messages.length) throw new Error('messages must not be empty');
  if (messages[messages.length - 1].role !== 'user') throw new Error('the last message must be from the user');
  return { model: 'balanced-m', system, messages, temperature: p.temperature, maxTokens: p.maxTokens, stop: p.stop.slice() };
}

console.log(buildRequest('classify', 'Label the email.', [{ role: 'user', content: 'Where is my parcel?' }]));`,
      tests: `
        const m = [{ role: 'user', content: 'Hi' }];
        test('classify preset', () => { const r = buildRequest('classify', 'S', m); assertEqual([r.temperature, r.maxTokens, r.stop], [0, 10, ['\\n']]); });
        test('answer preset', () => { const r = buildRequest('answer', 'S', m); assertEqual([r.temperature, r.maxTokens, r.stop], [0.2, 600, []]); });
        test('write preset and the rest of the request', () => { const r = buildRequest('write', 'S', m); assertEqual(r, { model: 'balanced-m', system: 'S', messages: m, temperature: 0.9, maxTokens: 1200, stop: [] }); });
        test('unknown task throws', () => assertThrows(() => buildRequest('dance', 'S', m)));
        test('empty messages throw', () => assertThrows(() => buildRequest('answer', 'S', [])));
        test('must end with a user message', () => assertThrows(() => buildRequest('answer', 'S', [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }])));
      `,
      hint: 'A lookup object of presets, three checks that throw, then build the object.'
    }
  });
})();

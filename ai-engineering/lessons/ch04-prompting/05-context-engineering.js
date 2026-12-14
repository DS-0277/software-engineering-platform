(function () {
  window.LESSONS.push({
    id: 'context-engineering',
    title: 'Context Engineering and Budgets',
    summary: 'Prompting grows into context engineering: deciding everything that goes into the window on each call. The parts of a context (instructions, examples, memory, retrieved documents, tool results, history, the reply reserve), giving each a token budget, ordering for quality and caching, and keeping the context small, relevant and fresh.',
    sections: [
      {
        heading: 'From prompt to context',
        html: `
          <p>In a real application the text you write by hand, the prompt, is only a small part of what the model sees. Each call\'s window is <b>assembled by code</b> from many sources: the system prompt, examples, facts about the user, retrieved documents, tool results, the conversation so far. <b>Context engineering</b> is the job of deciding, on every call, what goes in, in what order, and in how many tokens.</p>
          <p>It matters because the model can only use what is in the window (Lesson 2.6), and because more is not better: irrelevant text distracts the model, costs money and slows every call. The aim is the <b>smallest set of high-signal tokens</b> that lets the model do the task well.</p>`
      },
      {
        heading: 'The shelf: parts of a context',
        html: `
          <table class="tbl">
            <tr><th>Part</th><th>Changes</th><th>Typical size</th></tr>
            <tr><td><b>System instructions</b></td><td>Rarely (per release)</td><td>200 to 3,000 tokens</td></tr>
            <tr><td><b>Tool definitions</b></td><td>Rarely</td><td>100 to 500 per tool</td></tr>
            <tr><td><b>Examples</b></td><td>Rarely, or per request if dynamic</td><td>200 to 2,000</td></tr>
            <tr><td><b>Memory / user facts</b></td><td>Per user</td><td>50 to 500</td></tr>
            <tr><td><b>Retrieved documents</b></td><td>Per request</td><td>1,000 to 20,000+</td></tr>
            <tr><td><b>Tool results</b></td><td>Per step</td><td>Anything; can be huge</td></tr>
            <tr><td><b>Conversation history</b></td><td>Every turn</td><td>Grows without limit unless managed</td></tr>
            <tr><td><b>Reply reserve</b></td><td>-</td><td>max_tokens, plus thinking budget</td></tr>
          </table>
          <p>The 3D shelf below stacks these parts in a window. Change the window size and the document count, and watch what overflows and what gets trimmed.</p>`
      },
      {
        heading: 'Budgets',
        html: `
          <p>Give each part a <b>token budget</b> and enforce it in code, like memory in a program. A support assistant with a 32,000-token working budget might allocate:</p>
          <ul>
            <li>Instructions and tools: 3,000 (fixed)</li>
            <li>Examples: 1,500 (fixed)</li>
            <li>User facts: 500</li>
            <li>Retrieved documents: 12,000 (top passages until full)</li>
            <li>History: 9,000 (recent turns verbatim, older turns summarised)</li>
            <li>Reply reserve: 2,000</li>
            <li>Safety margin: 4,000</li>
          </ul>
          <p>When something must give, decide the <b>priority</b> in advance: usually instructions and the latest user message are never cut; then the reply reserve; then documents and history are trimmed (least relevant documents and oldest turns first).</p>
          <p>Note that the working budget is often far below the model\'s maximum window. You choose it for cost, speed and quality, not because the model forces you.</p>`,
        tip: 'Log the token count of each part on every call. When quality drops, the breakdown often shows why: history grew, or retrieval suddenly returned ten long documents.'
      },
      {
        heading: 'Order and placement',
        html: `
          <ul>
            <li><b>Stable first, changing last.</b> Instructions, tools and fixed examples first; per-user and per-request material later; the user\'s message last. This order is also what makes prompt caching work (next lesson).</li>
            <li><b>Documents before the question.</b> Long material, then the question that refers to it.</li>
            <li><b>Label everything.</b> Wrap each part in tags with ids, such as <code>&lt;document id="RET-01"&gt;</code>, so the model can cite and you can trace.</li>
            <li><b>Mind the middle.</b> Information in the middle of a very long context is more easily overlooked. Put the most relevant documents near the start or end of their section, and keep the context short enough that it matters less.</li>
          </ul>`
      },
      {
        heading: 'Keeping context healthy',
        html: `
          <ul>
            <li><b>Relevant:</b> retrieve fewer, better passages (Chapters 5 and 6) instead of whole documents.</li>
            <li><b>Compact:</b> summarise old turns; strip boilerplate (headers, footers, HTML) from documents; shorten verbose tool results to what matters.</li>
            <li><b>Fresh:</b> remove facts that are no longer true (an old order status) so they do not contradict new ones.</li>
            <li><b>Isolated:</b> in agents, give sub-tasks their own clean context instead of one ever-growing window (Chapter 8).</li>
            <li><b>Safe:</b> anything from users, documents or tools is <b>data</b>, not instructions; keep it in tagged blocks (Chapter 11).</li>
          </ul>`
      }
    ],
    mistakes: [
      'Stuffing the whole window "because it fits", making calls slower, costlier and often worse.',
      'No budgets, so one long document or chat silently pushes out the instructions or the reply room.',
      'Putting changing content before stable content, which defeats caching.',
      'Keeping stale facts that contradict newer ones.',
      'Pasting raw tool output (whole HTML pages, huge JSON) into the context.'
    ],
    recap: [
      'Context engineering decides what goes into the window on every call, assembled by code from many sources.',
      'Parts include instructions, tools, examples, memory, documents, tool results, history and the reply reserve.',
      'Give each part a token budget and a priority for trimming; never cut the instructions or the latest message.',
      'Order stable parts first and changing parts last; documents before the question; label everything.',
      'Keep context relevant, compact, fresh, isolated and safe.'
    ],
    exercises: [
      {
        id: 'ce-order',
        kind: 'scenario',
        type: 'order',
        title: 'Assemble the window',
        instructions: '<p>Put the parts of a support assistant\'s context in a good order, from first to last.</p>',
        items: ['System instructions and rules', 'Tool definitions', 'Fixed few-shot examples', 'Facts about this customer', 'Retrieved help-centre passages', 'Recent conversation turns', 'The customer\'s new message'],
        hint: 'Stable things first, the newest message last.'
      },
      {
        id: 'ce-budget',
        kind: 'estimate',
        title: 'Room for documents',
        instructions: '<p>A feature uses a <b>16,000-token</b> working budget. Instructions take <b>2,200</b>, examples <b>1,300</b>, history <b>4,000</b>, the new message <b>150</b>, and you reserve <b>1,500</b> for the reply and <b>850</b> as a margin. How many tokens are left for retrieved documents?</p>',
        answer: 6000,
        range: [6000, 6000],
        unit: 'tokens',
        steps: '2,200 + 1,300 + 4,000 + 150 + 1,500 + 850 = 10,000. 16,000 − 10,000 = <b>6,000</b> tokens for documents, about 6 to 10 good passages.',
        hint: 'Add up everything else and subtract from the budget.'
      },
      {
        id: 'ce-pack',
        title: 'Pack documents into a budget',
        instructions: `<p>Write <code>packDocuments(docs, budget)</code>. <code>docs</code> is an array of <code>{ id, text, score }</code>. Choose documents in order of <b>highest score first</b> (ties keep the original order), adding each one only if its tokens fit in what is left of the budget (skip ones that do not fit and keep trying smaller ones). Count tokens with <code>AI.countTokens(text) + 10</code> (10 for the tags). Return <code>{ ids, used }</code>: the chosen ids in the order chosen, and the total tokens used.</p>`,
        starter: `function packDocuments(docs, budget) {
}

const docs = [
  { id: 'RET-01', text: 'Unworn items can be returned within 30 days for a full refund.', score: 0.92 },
  { id: 'RET-02', text: 'Sale items can be exchanged but not refunded. Gift cards cannot be returned. Custom furniture made to order cannot be returned unless it arrives damaged or faulty, in which case contact us within 48 hours with photos.', score: 0.71 },
  { id: 'SHP-01', text: 'Standard delivery takes 3 to 5 working days.', score: 0.40 }
];
console.log(packDocuments(docs, 60));`,
        solution: `function packDocuments(docs, budget) {
  const sorted = docs.map((d, i) => ({ d, i })).sort((a, b) => b.d.score - a.d.score || a.i - b.i);
  const ids = [];
  let used = 0;
  for (const { d } of sorted) {
    const t = AI.countTokens(d.text) + 10;
    if (used + t <= budget) { ids.push(d.id); used += t; }
  }
  return { ids, used };
}

const docs = [
  { id: 'RET-01', text: 'Unworn items can be returned within 30 days for a full refund.', score: 0.92 },
  { id: 'RET-02', text: 'Sale items can be exchanged but not refunded. Gift cards cannot be returned. Custom furniture made to order cannot be returned unless it arrives damaged or faulty, in which case contact us within 48 hours with photos.', score: 0.71 },
  { id: 'SHP-01', text: 'Standard delivery takes 3 to 5 working days.', score: 0.40 }
];
console.log(packDocuments(docs, 60));`,
        tests: `
          const docs = [{ id: 'RET-01', text: 'Unworn items can be returned within 30 days for a full refund.', score: 0.92 }, { id: 'RET-02', text: 'Sale items can be exchanged but not refunded. Gift cards cannot be returned. Custom furniture made to order cannot be returned unless it arrives damaged or faulty, in which case contact us within 48 hours with photos.', score: 0.71 }, { id: 'SHP-01', text: 'Standard delivery takes 3 to 5 working days.', score: 0.40 }];
          const t = (d) => AI.countTokens(d.text) + 10;
          test('everything fits with a big budget', () => assertEqual(packDocuments(docs, 10000), { ids: ['RET-01', 'RET-02', 'SHP-01'], used: t(docs[0]) + t(docs[1]) + t(docs[2]) }));
          test('skips a document that does not fit and keeps going', () => assertEqual(packDocuments(docs, t(docs[0]) + t(docs[2])).ids, ['RET-01', 'SHP-01']));
          test('highest score first', () => assertEqual(packDocuments([docs[2], docs[0]], 10000).ids, ['RET-01', 'SHP-01']));
          test('nothing fits', () => assertEqual(packDocuments(docs, 5), { ids: [], used: 0 }));
          test('never goes over the budget', () => { for (const b of [20, 40, 60, 80, 100]) assert(packDocuments(docs, b).used <= b, 'over budget at ' + b); });
        `,
        hint: 'Sort a copy by score, then a greedy loop that adds what fits.'
      }
    ],
    quiz: [
      { q: 'Context engineering is mainly about…', options: ['Deciding what goes into the window on each call, in what order and size', 'Choosing fonts', 'Training the model', 'Writing one perfect prompt'], answer: 0, explain: 'The window is assembled by code each call.' },
      { q: 'Why not always fill the context window?', options: ['Irrelevant text distracts the model and adds cost and latency', 'Providers forbid it', 'It deletes the system prompt', 'It is always fine'], answer: 0, explain: 'Smallest high-signal context wins.' },
      { q: 'Which part should usually never be trimmed?', options: ['The instructions and the latest user message', 'Old history', 'Low-scoring documents', 'Verbose tool output'], answer: 0, explain: 'Without them the call is meaningless.' },
      { q: 'Why put stable parts first?', options: ['It helps the model and makes prompt caching possible', 'It is alphabetical', 'APIs require it', 'It reduces output tokens'], answer: 0, explain: 'Caches match a stable prefix.' },
      { q: 'A tool returns a 40,000-token HTML page. Best handling?', options: ['Extract the relevant part before adding it to the context', 'Paste it all', 'Drop the system prompt to make room', 'Raise max_tokens'], answer: 0, explain: 'Keep context compact.' },
      { q: 'An old "order processing" fact sits next to a new "order shipped" fact. Risk?', options: ['Contradictory stale facts confuse the model', 'None', 'Higher temperature', 'Lower cost'], answer: 0, explain: 'Keep context fresh.' }
    ],
    project: {
      id: 'ce-project',
      title: 'A context assembler with budgets',
      instructions: `<p>Write <code>assemble({ system, examples, facts, docs, history, message }, budgets)</code>. Token counts use <code>AI.countTokens(text)</code>. <code>budgets</code> is <code>{ docs, history }</code>.</p>
        <ol>
          <li><b>Docs</b>: sort by score (highest first), keep adding while the running total of their tokens stays within <code>budgets.docs</code> (skip ones that do not fit). Join kept ones as <code>&lt;document id="ID"&gt;TEXT&lt;/document&gt;</code> lines (joined with <code>'\\n'</code>).</li>
          <li><b>History</b>: keep the <b>most recent</b> messages whose total tokens (of <code>content</code>) fit in <code>budgets.history</code>; stop at the first older message that does not fit. Keep them in original order.</li>
          <li>Build <code>system</code> as: the system text, then <code>'Examples:\\n' + examples.join('\\n')</code>, then <code>'Facts: ' + facts.join('; ')</code>, then the documents, joined with <code>'\\n\\n'</code>. Leave out empty parts (no examples, no facts, no docs).</li>
          <li>Return <code>{ system, messages: [...keptHistory, { role: 'user', content: message }], report }</code> where <code>report</code> is <code>{ docs: keptDocCount, droppedDocs, history: keptHistoryCount, droppedHistory }</code>.</li>
        </ol>`,
      starter: `function assemble({ system, examples, facts, docs, history, message }, budgets) {
}

const ctx = assemble({
  system: 'You are the Oak & Linen assistant.',
  examples: ['Q: Delivery time? A: 3 to 5 working days [SHP-01].'],
  facts: ['Customer: Ana', 'Plan: Plus member'],
  docs: [
    { id: 'RET-01', text: 'Unworn items can be returned within 30 days.', score: 0.9 },
    { id: 'SHP-01', text: 'Standard delivery takes 3 to 5 working days.', score: 0.3 }
  ],
  history: [
    { role: 'user', content: 'Hi, I bought a lamp last week.' },
    { role: 'assistant', content: 'Thanks! How can I help with your lamp?' }
  ],
  message: 'Can I return it?'
}, { docs: 15, history: 100 });
console.log(ctx.system);
console.log(ctx.report);`,
      solution: `function assemble({ system, examples, facts, docs, history, message }, budgets) {
  const sorted = docs.map((d, i) => ({ d, i })).sort((a, b) => b.d.score - a.d.score || a.i - b.i);
  const keptDocs = [];
  let docTokens = 0;
  for (const { d } of sorted) {
    const t = AI.countTokens(d.text);
    if (docTokens + t <= budgets.docs) { keptDocs.push(d); docTokens += t; }
  }

  const keptHistory = [];
  let histTokens = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    const t = AI.countTokens(history[i].content);
    if (histTokens + t > budgets.history) break;
    keptHistory.unshift(history[i]);
    histTokens += t;
  }

  const parts = [system];
  if (examples.length) parts.push('Examples:\\n' + examples.join('\\n'));
  if (facts.length) parts.push('Facts: ' + facts.join('; '));
  if (keptDocs.length) parts.push(keptDocs.map((d) => '<document id="' + d.id + '">' + d.text + '</document>').join('\\n'));

  return {
    system: parts.join('\\n\\n'),
    messages: [...keptHistory, { role: 'user', content: message }],
    report: { docs: keptDocs.length, droppedDocs: docs.length - keptDocs.length, history: keptHistory.length, droppedHistory: history.length - keptHistory.length }
  };
}

const ctx = assemble({
  system: 'You are the Oak & Linen assistant.',
  examples: ['Q: Delivery time? A: 3 to 5 working days [SHP-01].'],
  facts: ['Customer: Ana', 'Plan: Plus member'],
  docs: [
    { id: 'RET-01', text: 'Unworn items can be returned within 30 days.', score: 0.9 },
    { id: 'SHP-01', text: 'Standard delivery takes 3 to 5 working days.', score: 0.3 }
  ],
  history: [
    { role: 'user', content: 'Hi, I bought a lamp last week.' },
    { role: 'assistant', content: 'Thanks! How can I help with your lamp?' }
  ],
  message: 'Can I return it?'
}, { docs: 15, history: 100 });
console.log(ctx.system);
console.log(ctx.report);`,
      tests: `
        const d1 = { id: 'RET-01', text: 'Unworn items can be returned within 30 days.', score: 0.9 };
        const d2 = { id: 'SHP-01', text: 'Standard delivery takes 3 to 5 working days.', score: 0.3 };
        const h = [{ role: 'user', content: 'Hi, I bought a lamp last week.' }, { role: 'assistant', content: 'Thanks! How can I help with your lamp?' }, { role: 'user', content: 'It flickers.' }];
        const base = { system: 'S', examples: ['E1'], facts: ['F1', 'F2'], docs: [d2, d1], history: h, message: 'Return?' };
        const T = (s) => AI.countTokens(s);
        test('builds the system text in order', () => assertEqual(assemble(base, { docs: 1000, history: 1000 }).system, 'S\\n\\nExamples:\\nE1\\n\\nFacts: F1; F2\\n\\n<document id="RET-01">' + d1.text + '</document>\\n<document id="SHP-01">' + d2.text + '</document>'));
        test('leaves out empty parts', () => assertEqual(assemble({ ...base, examples: [], facts: [], docs: [] }, { docs: 1000, history: 1000 }).system, 'S'));
        test('docs respect their budget', () => { const r = assemble(base, { docs: T(d1.text), history: 1000 }); assertEqual([r.report.docs, r.report.droppedDocs], [1, 1]); assert(r.system.includes('RET-01') && !r.system.includes('SHP-01'), 'keeps the best one'); });
        test('keeps the most recent history that fits', () => { const r = assemble(base, { docs: 0, history: T(h[2].content) + T(h[1].content) }); assertEqual(r.messages.map((m) => m.content), [h[1].content, h[2].content, 'Return?']); assertEqual([r.report.history, r.report.droppedHistory], [2, 1]); });
        test('the new message is always last', () => { const r = assemble(base, { docs: 0, history: 0 }); assertEqual(r.messages, [{ role: 'user', content: 'Return?' }]); });
      `,
      hint: 'Three small steps: pick docs (greedy by score), pick history (walk backwards), then join the parts that are not empty.'
    }
  });
})();

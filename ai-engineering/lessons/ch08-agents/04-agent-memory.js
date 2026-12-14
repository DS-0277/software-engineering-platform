(function () {
  window.LESSONS.push({
    id: 'agent-memory',
    title: 'Memory and Resumable State',
    summary: 'What an agent remembers and where: the context window as working memory, compaction when it fills, notes and long-term memory outside the context, and checkpoints that let a long task survive a crash, a deploy or a wait for approval.',
    sections: [
      {
        heading: 'Three kinds of memory',
        html: `
          <p>Models have no memory between calls. Everything an agent "remembers" is something your code chose to put in front of it. It helps to name three kinds:</p>
          <table class="tbl">
            <tr><th>Kind</th><th>Where it lives</th><th>Lasts</th><th>Example</th></tr>
            <tr><td><b>Working memory</b></td><td>The context window</td><td>One run</td><td>The calls and results so far</td></tr>
            <tr><td><b>Task state</b></td><td>Your database, as a checkpoint</td><td>Until the task ends</td><td>Plan, step reached, refund pending approval</td></tr>
            <tr><td><b>Long-term memory</b></td><td>A store the agent reads and writes</td><td>Across tasks</td><td>"Ana prefers email; her address changed in March"</td></tr>
          </table>
          <p>Mixing them up causes most memory bugs: task state kept only in the context is lost when the process restarts; long-term facts stuffed into every prompt waste tokens and leak between customers.</p>`
      },
      {
        heading: 'When the context fills up',
        html: `
          <p>A long run eventually exceeds the context window, and quality drops well before that as old, irrelevant results crowd the important ones. Three tools, from cheapest to richest:</p>
          <ul>
            <li><b>Trim tool results</b>: keep the last few results in full and replace older ones with a short placeholder ("[result of get_order OL-1043 cleared]"). Cheap and often enough.</li>
            <li><b>Compact</b>: when the context passes a threshold (say 70% of the window), ask the model to <b>summarise</b> the run so far (goal, decisions, facts found, what is left) and continue from the summary plus the latest messages.</li>
            <li><b>Take notes</b>: give the agent a note-writing tool. It records key facts as it goes, and the notes are re-inserted after compaction, so nothing important depends on the summary alone.</li>
          </ul>
          <p>Always keep the <b>rules</b> and the <b>goal</b> outside what gets compacted. The scene below shows a context filling, then being compacted.</p>`
      },
      {
        heading: 'Long-term memory',
        html: `
          <p>Some facts should outlive a task: a customer\'s preferences, a fix that worked last time, a team\'s conventions. Long-term memory is a store (rows, documents or vectors) with tools to <b>save</b> and <b>recall</b>.</p>
          <ul>
            <li><b>Scope it</b>: memories about Ana are only ever recalled in Ana\'s conversations. Key every memory by customer or tenant and filter in code, not in the prompt.</li>
            <li><b>Recall selectively</b>: search for relevant memories (Chapter 5) rather than loading all of them.</li>
            <li><b>Let people see and delete</b> what is stored about them. Memory is personal data (Chapter 10).</li>
            <li><b>Expire and correct</b>: an old address is worse than none. Store dates, and prefer the newest fact.</li>
            <li><b>Treat memories as untrusted</b>: a memory written from a malicious email can steer future runs (memory poisoning).</li>
          </ul>`
      },
      {
        heading: 'Checkpoints and resuming',
        html: `
          <p>A task that takes minutes or days will be interrupted: a deploy restarts the server, a tool times out, a refund waits overnight for approval. If the only copy of the run is in memory, it is lost and may be <b>repeated</b>, with side effects twice.</p>
          <p>The fix is to save a <b>checkpoint</b> after every step: the messages, the step number, pending approvals, and the idempotency keys used. To resume, load the latest checkpoint and continue the loop from there.</p>
          <pre class="w-code">for each step:
  load checkpoint (or start fresh)
  decide → act (with idempotency key from the checkpoint) → append result
  save checkpoint  ← if we crash after this, we resume from here</pre>
          <p>Two rules make resuming safe: <b>save after every side effect</b>, and <b>give every side effect an idempotency key</b> derived from the task and step (Lesson 7.4), so replaying a step whose result was not saved does no harm.</p>`,
        tip: 'Waiting for a person is just a long pause. Save the checkpoint with status "waiting", end the process, and resume when the approval arrives. Never hold a process open for hours.'
      }
    ],
    mistakes: [
      'Keeping task state only in the context window, so a restart loses or repeats the task.',
      'Letting the context grow until quality drops, with no trimming or compaction.',
      'Compacting the rules and goal away along with old tool results.',
      'Long-term memories not scoped to a customer, so facts leak between people.',
      'No way for people to see or delete what is remembered about them.',
      'Checkpointing before a side effect but not after, so a crash repeats it.'
    ],
    recap: [
      'Name three kinds of memory: working (context), task state (checkpoints) and long-term (a store).',
      'Trim old results, compact with a summary, and keep notes as the context fills; never compact the rules or goal.',
      'Long-term memory is scoped, searched, dated, visible, deletable and treated as untrusted.',
      'Checkpoint after every step and use idempotency keys, so a resumed task never repeats a side effect.',
      'Waiting for approval is a saved state, not an open process.'
    ],
    exercises: [
      {
        id: 'mem-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Where does it belong?',
        instructions: '<p>Choose where each piece of information should live.</p>',
        buckets: ['Working memory', 'Task state', 'Long-term memory'],
        items: [
          { text: 'The result of the get_order call two steps ago', bucket: 'Working memory', why: 'Needed in this run only.' },
          { text: 'A £420 refund waiting for a manager\'s approval', bucket: 'Task state', why: 'Must survive restarts until the task ends.' },
          { text: 'Ana prefers to be contacted by email', bucket: 'Long-term memory', why: 'Useful across future conversations, scoped to Ana.' },
          { text: 'The idempotency key used for step 4\'s refund', bucket: 'Task state', why: 'Needed to resume safely.' },
          { text: 'The model\'s reasoning about which order to check next', bucket: 'Working memory', why: 'Only matters right now.' },
          { text: 'Tom\'s delivery address changed in March 2026', bucket: 'Long-term memory', why: 'A dated fact about Tom.' }
        ],
        hint: 'How long must it last, and who is it about?'
      },
      {
        id: 'mem-compact',
        kind: 'estimate',
        title: 'When does it compact?',
        instructions: '<p>An agent\'s context starts at 3,000 tokens and each step adds 1,500. It compacts when the context passes 70% of a 32,000-token window. After how many steps does the first compaction happen?</p>',
        answer: 13,
        range: [13, 13],
        unit: 'steps',
        steps: ['70% of 32,000 = 22,400', 'After n steps: 3,000 + 1,500n', '3,000 + 1,500n > 22,400 → n > 12.9', 'So after step 13 (22,500 tokens)'],
        hint: 'Solve 3,000 + 1,500n > 22,400.'
      },
      {
        id: 'mem-trim',
        title: 'Trim old tool results',
        instructions: `<p>Write <code>trimResults(messages, keep = 2)</code>. Return a <b>new</b> array where every <code>tool</code> message except the last <code>keep</code> has its content replaced by <code>'[cleared]'</code>. All other messages stay as they are, and the input must not be changed.</p>`,
        starter: `function trimResults(messages, keep = 2) {
}

const msgs = [
  { role: 'user', content: 'goal' },
  { role: 'tool', toolCallId: 'a', content: 'long result A' },
  { role: 'tool', toolCallId: 'b', content: 'long result B' },
  { role: 'tool', toolCallId: 'c', content: 'long result C' }
];
console.log(trimResults(msgs));`,
        solution: `function trimResults(messages, keep = 2) {
  const toolIdx = messages.map((m, i) => (m.role === 'tool' ? i : -1)).filter((i) => i >= 0);
  const clear = new Set(toolIdx.slice(0, Math.max(0, toolIdx.length - keep)));
  return messages.map((m, i) => (clear.has(i) ? { ...m, content: '[cleared]' } : m));
}

const msgs = [
  { role: 'user', content: 'goal' },
  { role: 'tool', toolCallId: 'a', content: 'long result A' },
  { role: 'tool', toolCallId: 'b', content: 'long result B' },
  { role: 'tool', toolCallId: 'c', content: 'long result C' }
];
console.log(trimResults(msgs));`,
        tests: `
          const M = () => [{ role: 'user', content: 'goal' }, { role: 'tool', toolCallId: 'a', content: 'A' }, { role: 'assistant', content: 'x' }, { role: 'tool', toolCallId: 'b', content: 'B' }, { role: 'tool', toolCallId: 'c', content: 'C' }];
          test('clears all but the last two', () => assertEqual(trimResults(M()).map((m) => m.content), ['goal', '[cleared]', 'x', 'B', 'C']));
          test('keep = 1', () => assertEqual(trimResults(M(), 1).map((m) => m.content), ['goal', '[cleared]', 'x', '[cleared]', 'C']));
          test('keeps ids', () => assertEqual(trimResults(M(), 0)[1], { role: 'tool', toolCallId: 'a', content: '[cleared]' }));
          test('does not change the input', () => { const m = M(); trimResults(m, 0); assertEqual(m[1].content, 'A'); });
          test('fewer results than keep', () => assertEqual(trimResults(M(), 5).map((m) => m.content), ['goal', 'A', 'x', 'B', 'C']));
        `,
        hint: 'Collect the indexes of tool messages, then clear all but the last keep.'
      }
    ],
    quiz: [
      { q: 'Where should a refund waiting for approval be stored?', options: ['Only in the context', 'In a saved checkpoint', 'In the system prompt', 'In long-term memory for all customers'], answer: 1, explain: 'It must survive a restart.' },
      { q: 'What should never be compacted away?', options: ['Old tool results', 'The rules and the goal', 'Error messages', 'Duplicate searches'], answer: 1, explain: 'They define the task.' },
      { q: 'Why scope long-term memories by customer in code?', options: ['It is faster', 'So facts about one person never reach another', 'To save tokens only', 'Models require it'], answer: 1, explain: 'Filters in prompts can fail; code filters cannot.' },
      { q: 'A crash happens after a refund ran but before the checkpoint was saved. What prevents a double refund on resume?', options: ['A retry delay', 'The idempotency key derived from task and step', 'Lower temperature', 'A longer context'], answer: 1, explain: 'The backend recognises the replay.' },
      { q: 'What is the cheapest first step when context grows too large?', options: ['Switch to a bigger model', 'Trim old tool results', 'Restart the task', 'Delete the goal'], answer: 1, explain: 'Old results are usually the bulk.' },
      { q: 'How should an agent wait two days for an approval?', options: ['Keep the process open', 'Save a waiting checkpoint and resume when approval arrives', 'Poll every second', 'Approve itself'], answer: 1, explain: 'Pauses are state, not processes.' }
    ],
    project: {
      id: 'mem-project',
      title: 'A resumable task',
      instructions: `<p>Write <code>async runResumable({ store, taskId, steps })</code>. <code>steps</code> is a list of async functions <code>(state) =&gt; newState</code>. <code>store</code> has <code>load(id)</code> (returns the saved object or <code>undefined</code>) and <code>save(id, obj)</code>.</p>
        <ul>
          <li>Load the checkpoint for <code>taskId</code>; if none, start from <code>{ next: 0, state: {} }</code>.</li>
          <li>Run steps from <code>next</code> onward. After each step succeeds, save <code>{ next: i + 1, state }</code>.</li>
          <li>If a step returns <code>{ wait: reason }</code> as its state, save the checkpoint with <code>next</code> still pointing at that step plus <code>waiting: reason</code>, and return <code>{ status: 'waiting', reason }</code>. That step will run again on resume.</li>
          <li>If a step throws, let the error propagate (the checkpoint before it is already saved).</li>
          <li>When all steps are done, return <code>{ status: 'done', state }</code>.</li>
        </ul>`,
      starter: `async function runResumable({ store, taskId, steps }) {
}

const db = new Map();
const store = { load: (id) => db.get(id), save: (id, v) => db.set(id, JSON.parse(JSON.stringify(v))) };
const steps = [async (s) => ({ ...s, order: 'OL-1042' }), async (s) => ({ ...s, refunded: 420 })];
console.log(await runResumable({ store, taskId: 't1', steps }), db.get('t1'));`,
      solution: `async function runResumable({ store, taskId, steps }) {
  const saved = store.load(taskId) || { next: 0, state: {} };
  let state = saved.state;
  for (let i = saved.next; i < steps.length; i++) {
    const out = await steps[i](state);
    if (out && out.wait) {
      store.save(taskId, { next: i, state, waiting: out.wait });
      return { status: 'waiting', reason: out.wait };
    }
    state = out;
    store.save(taskId, { next: i + 1, state });
  }
  return { status: 'done', state };
}

const db = new Map();
const store = { load: (id) => db.get(id), save: (id, v) => db.set(id, JSON.parse(JSON.stringify(v))) };
const steps = [async (s) => ({ ...s, order: 'OL-1042' }), async (s) => ({ ...s, refunded: 420 })];
console.log(await runResumable({ store, taskId: 't1', steps }), db.get('t1'));`,
      tests: `
        const mk = () => { const db = new Map(); return { db, load: (id) => db.get(id), save: (id, v) => db.set(id, JSON.parse(JSON.stringify(v))) }; };
        test('runs all steps and checkpoints', async () => { const s = mk(); const r = await runResumable({ store: s, taskId: 't', steps: [async (x) => ({ ...x, a: 1 }), async (x) => ({ ...x, b: 2 })] }); assertEqual(r, { status: 'done', state: { a: 1, b: 2 } }); assertEqual(s.db.get('t'), { next: 2, state: { a: 1, b: 2 } }); });
        test('resumes after a crash without repeating done steps', async () => { const s = mk(); let ran = []; let fail = true; const steps = [async (x) => { ran.push(0); return { ...x, a: 1 }; }, async (x) => { ran.push(1); if (fail) throw new Error('crash'); return { ...x, b: 2 }; }]; await assertRejects(() => runResumable({ store: s, taskId: 't', steps })); fail = false; const r = await runResumable({ store: s, taskId: 't', steps }); assertEqual(ran, [0, 1, 1]); assertEqual(r.state, { a: 1, b: 2 }); });
        test('waits and resumes at the same step', async () => { const s = mk(); let approved = false; const steps = [async (x) => ({ ...x, a: 1 }), async (x) => (approved ? { ...x, paid: true } : { wait: 'approval' }), async (x) => ({ ...x, told: true })]; assertEqual(await runResumable({ store: s, taskId: 't', steps }), { status: 'waiting', reason: 'approval' }); assertEqual(s.db.get('t'), { next: 1, state: { a: 1 }, waiting: 'approval' }); approved = true; assertEqual(await runResumable({ store: s, taskId: 't', steps }), { status: 'done', state: { a: 1, paid: true, told: true } }); });
        test('separate tasks do not mix', async () => { const s = mk(); await runResumable({ store: s, taskId: 'x', steps: [async () => ({ v: 'x' })] }); assertEqual((await runResumable({ store: s, taskId: 'y', steps: [async (st) => ({ ...st, w: 1 })] })).state, { w: 1 }); });
      `,
      hint: 'Start the loop at saved.next and save after each step.'
    }
  });
})();

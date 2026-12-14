(function () {
  window.LESSONS.push({
    id: 'tool-calling',
    title: 'How Tool Calling Works',
    summary: 'Why a model needs tools to act on the world, the round trip between model and code, how a tool is described with a JSON Schema, one complete round in code, controlling which tools get called, and when a tool is the wrong answer.',
    sections: [
      {
        heading: 'A model can only write text',
        html: `
          <figure class="ai-cover"><img src="images/oak-agents.jpg" alt="A green ceramic hub on linen with four curved oak tracks leading to small ceramic tools: a magnifier, a stack of cards, a gear and a bar chart, one track passing a terracotta gate."><figcaption>The model sits in the middle. Your code owns the tracks, the tools and the gate.</figcaption></figure>
          <p>A language model reads text and writes text. It cannot look up an order, read today\'s date from a clock, run a calculation exactly, or refund a customer. Everything it "knows" is frozen in its weights plus whatever is in the prompt (Lesson 2.6).</p>
          <p><b>Tool calling</b> (also called function calling) bridges that gap. You describe some functions to the model. When a function would help, the model replies with a structured request to call it, instead of an answer. <b>Your code</b> runs the function and sends the result back, and the model carries on with real data.</p>
          <ul>
            <li><b>Fresh facts</b>: order status, stock levels, the weather, a search over your documents (RAG as a tool).</li>
            <li><b>Exact work</b>: arithmetic, date maths, database queries, running code.</li>
            <li><b>Actions</b>: sending an email, creating a ticket, issuing a refund. These need the most care (Lesson 7.4).</li>
          </ul>
          <p>The key idea for the whole chapter: <b>the model never runs anything</b>. It only asks. Your code decides whether to run the tool, runs it, and owns every side effect.</p>`
      },
      {
        heading: 'The round trip',
        html: `
          <p>One tool call takes two model calls:</p>
          <ol>
            <li>You send the conversation <b>plus the tool definitions</b>.</li>
            <li>The model replies with <code>stopReason: 'tool_use'</code> and one or more <b>tool calls</b>: a tool name, an id, and arguments as JSON.</li>
            <li>Your code checks the arguments, runs the tool, and gets a result (or an error).</li>
            <li>You append the model\'s tool-call message and a <b>tool result</b> message (matched by id) to the conversation, and call the model again.</li>
            <li>The model either asks for another tool or writes the final answer with <code>stopReason: 'end'</code>.</li>
          </ol>
          <p>Step through the scene to follow one question about an order through every hop. Notice what the model sees and what it never touches.</p>`
      },
      {
        heading: 'Describing a tool',
        html: `
          <p>A tool definition has three parts: a <b>name</b>, a <b>description</b> written for the model, and an <b>input schema</b> in JSON Schema that says exactly which arguments are allowed. The toy kit\'s pretend shop has four tools. Here is one:</p>
          <pre class="w-code">{
  name: 'get_order',
  description: 'Get one order by its order id (like OL-1042): item, total, status and delivery date.',
  inputSchema: {
    type: 'object',
    properties: {
      order_id: { type: 'string', pattern: '^OL-\\\\d{4}$', description: 'Order id, like OL-1042' }
    },
    required: ['order_id'],
    additionalProperties: false
  }
}</pre>
          <p>The model never sees your function\'s code. It chooses a tool, and fills in arguments, using only the name, description and schema, so those are a prompt in their own right (Lesson 7.2). They also cost tokens on every call: tool definitions are sent with every request.</p>
          <p>Real APIs differ in the details. Some call the schema <code>parameters</code> or <code>input_schema</code>, some return arguments as a JSON <i>string</i> you must parse, and the role for tool results is <code>tool</code> in some and a <code>tool_result</code> block inside a user message in others. The shape of the loop is the same everywhere, and an adapter (Lesson 3.6) hides the differences.</p>`,
        examples: [
          {
            code: `const shop = AI.shop();
for (const t of shop.tools) console.log(t.name, '→', t.description);

// Running a tool yourself: the shop validates the input first.
console.log(shop.run('get_order', { order_id: 'OL-1043' }));
console.log(shop.run('get_order', { order_id: '1043' }));`
          }
        ]
      },
      {
        heading: 'One full round in code',
        html: `
          <p>Here is the whole round trip against the toy model. Read the messages array as it grows: user, assistant with a tool call, tool result, then the final answer.</p>`,
        examples: [
          {
            code: `const shop = AI.shop();
const messages = [{ role: 'user', content: 'Where is order OL-1043?' }];

const first = await AI.chat({ tools: shop.tools, messages });
console.log(first.stopReason, first.toolCalls);

// The model asked; our code runs the tool.
messages.push({ role: 'assistant', content: first.text, toolCalls: first.toolCalls });
for (const call of first.toolCalls) {
  const out = shop.run(call.name, call.input);
  messages.push({ role: 'tool', toolCallId: call.id, content: out.content, isError: out.isError });
}

const second = await AI.chat({ tools: shop.tools, messages });
console.log(second.stopReason, '→', second.text);
console.log('tokens in on the 2nd call:', second.usage.input);`
          }
        ]
      },
      {
        heading: 'Controlling which tools are called',
        html: `
          <table class="tbl">
            <tr><th>Setting</th><th>What the model may do</th><th>Use it for</th></tr>
            <tr><td><code>auto</code> (default)</td><td>Answer directly or call any tool</td><td>Normal assistants</td></tr>
            <tr><td><code>any</code> / <code>required</code></td><td>Must call some tool</td><td>A step that must act, such as a router</td></tr>
            <tr><td>A named tool</td><td>Must call that one tool</td><td>Extraction into a fixed shape; the first step of a flow</td></tr>
            <tr><td><code>none</code></td><td>Must not call tools</td><td>The final summary turn; a turn after a budget ran out</td></tr>
          </table>
          <p><b>Parallel calls.</b> When calls do not depend on each other ("where are OL-1043 and OL-1050?"), models can ask for several in one reply. Run them together and return every result before calling the model again. Every tool call must get exactly one result, or the API rejects the next request.</p>
          <p><b>Fewer tools, better choices.</b> Offer only the tools the current task needs. Forty similar tools cost thousands of tokens per call and make wrong picks more likely.</p>`,
        examples: [
          {
            code: `const shop = AI.shop();
const ask = (opts) => AI.chat({ tools: shop.tools, messages: [{ role: 'user', content: 'Where are orders OL-1043 and OL-1050?' }], ...opts });

console.log('one at a time:', (await ask({})).toolCalls);
console.log('parallel:', (await ask({ parallelTools: true })).toolCalls);
console.log('forced:', (await ask({ toolChoice: { name: 'search_help' } })).toolCalls);
console.log('none:', (await ask({ toolChoice: 'none' })).stopReason);`
          }
        ]
      },
      {
        heading: 'When not to use a tool',
        html: `
          <p>A tool round trip costs a second model call, more tokens and more latency. Before reaching for one, ask whether plain code can do the job:</p>
          <ul>
            <li><b>The input is always needed.</b> If every question about an order needs the order, fetch it in code first and put it in the prompt. No round trip, no chance the model forgets to ask.</li>
            <li><b>You only want a fixed shape back.</b> Use structured output (Lesson 4.3). A forced single tool also works and is a common trick.</li>
            <li><b>The step is deterministic.</b> Validation, routing on a known field, formatting: write code.</li>
          </ul>
          <p>Tools shine when the model must decide <i>whether</i> and <i>which</i> data or action is needed, from an open-ended request.</p>`,
        tip: 'Log every tool call and result with the request id. When an answer is wrong, the first question is always "what did the tools return?"'
      }
    ],
    mistakes: [
      'Thinking the model runs the tool. It only asks; your code runs it and owns the consequences.',
      'Forgetting to send the assistant\'s tool-call message back before the tool results, so the API rejects the request.',
      'Leaving a tool call without a result (for example, after an exception), which breaks the next request.',
      'Offering every tool on every request, paying for thousands of definition tokens and getting worse choices.',
      'Using a tool round trip for data the request always needs, instead of fetching it in code first.'
    ],
    recap: [
      'Tool calling lets a model ask your code to fetch data or act; the model never executes anything itself.',
      'A round trip: send tools, get toolCalls with stopReason tool_use, run them, send results by id, call again.',
      'A tool is a name, a description for the model, and a JSON Schema for its input; all three are sent on every call.',
      'Tool choice can be auto, any, a named tool or none; independent calls can run in parallel.',
      'If code can decide or fetch something deterministically, do it in code instead of a tool.'
    ],
    exercises: [
      {
        id: 'tcall-order',
        kind: 'scenario',
        type: 'order',
        title: 'Order the round trip',
        instructions: '<p>Put the steps of one tool round trip in order, from the user\'s question to the final answer.</p>',
        items: ['Send the messages and the tool definitions to the model', 'The model replies with a tool call and stopReason tool_use', 'Your code validates the arguments', 'Your code runs the tool', 'Append the assistant tool-call message and the tool result with the same id', 'Call the model again with the longer conversation', 'The model writes the final answer with stopReason end'],
        hint: 'The model asks, your code acts, the model answers.'
      },
      {
        id: 'tcall-who',
        kind: 'scenario',
        type: 'choice',
        title: 'Who issued the refund?',
        instructions: '<p>A support assistant refunded £420 to the wrong customer. The model\'s reply contained a call to <code>issue_refund</code> with the wrong order id. Which statement is most accurate?</p>',
        options: [
          { text: 'The model issued the refund, so the fix is a better model', why: 'The model cannot issue anything. It produced a request.' },
          { text: 'The application issued it by running the call unchecked; the fix is in code: check the order belongs to this customer and gate refunds', why: 'Yes. Your code chose to run the call. Ownership checks and approval for money moves belong there (Lesson 7.4).' },
          { text: 'The payment provider is at fault', why: 'It did exactly what it was asked.' },
          { text: 'Nobody, because tool calls are random', why: 'Calls are proposals your code accepted.' }
        ],
        answer: 1,
        hint: 'Which part of the system actually executed the refund?'
      },
      {
        id: 'tcall-results',
        title: 'Turn a reply into messages',
        instructions: `<p>Write <code>toolMessages(reply, run)</code>. <code>reply</code> is a model reply; <code>run(name, input)</code> runs a tool and returns <code>{ content, isError }</code>. Return the messages to append to the conversation:</p>
          <ul>
            <li>If the reply has no tool calls, return <code>[]</code>.</li>
            <li>Otherwise return the assistant message <code>{ role: 'assistant', content: reply.text, toolCalls: reply.toolCalls }</code> first, then one <code>{ role: 'tool', toolCallId, content, isError }</code> per call, in the same order as the calls.</li>
            <li>If <code>run</code> throws, still add a result for that call: content <code>'Tool failed: ' + error.message</code> and <code>isError: true</code>. Every call must get a result.</li>
          </ul>`,
        starter: `function toolMessages(reply, run) {
}

const shop = AI.shop();
const reply = await AI.chat({ tools: shop.tools, messages: [{ role: 'user', content: 'Where is order OL-1043?' }] });
console.log(toolMessages(reply, shop.run));`,
        solution: `function toolMessages(reply, run) {
  const calls = reply.toolCalls || [];
  if (!calls.length) return [];
  const out = [{ role: 'assistant', content: reply.text, toolCalls: calls }];
  for (const call of calls) {
    let result;
    try {
      result = run(call.name, call.input);
    } catch (e) {
      result = { content: 'Tool failed: ' + e.message, isError: true };
    }
    out.push({ role: 'tool', toolCallId: call.id, content: result.content, isError: !!result.isError });
  }
  return out;
}

const shop = AI.shop();
const reply = await AI.chat({ tools: shop.tools, messages: [{ role: 'user', content: 'Where is order OL-1043?' }] });
console.log(toolMessages(reply, shop.run));`,
        tests: `
          const REPLY = { text: '', stopReason: 'tool_use', toolCalls: [{ id: 'a', name: 'x', input: { n: 1 } }, { id: 'b', name: 'y', input: {} }] };
          const run = (name, input) => ({ content: name + JSON.stringify(input), isError: name === 'y' });
          test('no calls gives an empty list', () => assertEqual(toolMessages({ text: 'hi', toolCalls: [] }, run), []));
          test('missing toolCalls gives an empty list', () => assertEqual(toolMessages({ text: 'hi' }, run), []));
          test('assistant message first', () => assertEqual(toolMessages(REPLY, run)[0], { role: 'assistant', content: '', toolCalls: REPLY.toolCalls }));
          test('one result per call, in order', () => assertEqual(toolMessages(REPLY, run).slice(1), [{ role: 'tool', toolCallId: 'a', content: 'x{"n":1}', isError: false }, { role: 'tool', toolCallId: 'b', content: 'y{}', isError: true }]));
          test('a throwing tool still gets a result', () => assertEqual(toolMessages(REPLY, (n) => { if (n === 'x') throw new Error('boom'); return { content: 'ok', isError: false }; })[1], { role: 'tool', toolCallId: 'a', content: 'Tool failed: boom', isError: true }));
          test('works with the shop and the toy model', async () => {
            const shop = AI.shop();
            const messages = [{ role: 'user', content: 'Where is order OL-1043?' }];
            const r = await AI.chat({ tools: shop.tools, messages });
            messages.push(...toolMessages(r, shop.run));
            const final = await AI.chat({ tools: shop.tools, messages });
            assert(final.text.includes('on its way'), final.text);
          });
        `,
        hint: 'Start the list with the assistant message, then loop over the calls with try/catch around run.'
      }
    ],
    quiz: [
      { q: 'Who executes a tool call?', options: ['The model provider', 'The model itself', 'Your application code', 'The user\'s browser, always'], answer: 2, explain: 'The model only returns a request; your code runs it.' },
      { q: 'What does stopReason tool_use mean?', options: ['The answer is complete', 'The model wants one or more tools run before it continues', 'The token limit was hit', 'A tool failed'], answer: 1, explain: 'Run the calls and send the results back.' },
      { q: 'How does the model decide which tool to call?', options: ['By reading your function\'s source code', 'At random', 'From the tool names, descriptions and schemas you send', 'From the API key'], answer: 2, explain: 'That is all it sees, so write them carefully.' },
      { q: 'The model asked for two calls and one of your tools threw an exception. What should you send back?', options: ['Only the successful result', 'Nothing; retry the whole request', 'A result for both calls, the failed one marked as an error', 'A new user message saying sorry'], answer: 2, explain: 'Every call needs exactly one result.' },
      { q: 'Which tool choice suits the final summary turn after the budget is spent?', options: ['auto', 'any', 'none', 'A named tool'], answer: 2, explain: 'none forbids further calls.' },
      { q: 'Every question about an order needs that order\'s details. Best design?', options: ['A get_order tool the model may call', 'Fetch the order in code and put it in the prompt', 'Fine-tune the model on orders', 'Ask the user to paste the order'], answer: 1, explain: 'Always-needed data does not need a round trip.' }
    ],
    project: {
      id: 'tcall-project',
      title: 'One question, one round of tools',
      instructions: `<p>Write <code>async askOnce(question, shop)</code> that runs at most <b>one</b> round of tools:</p>
        <ol>
          <li>Call <code>AI.chat({ tools: shop.tools, messages })</code> with the question as the only user message.</li>
          <li>If the reply is not <code>tool_use</code>, return <code>{ text: reply.text, calls: [] }</code>.</li>
          <li>Otherwise run every call with <code>shop.run</code>, append the assistant message and the tool results, and call the model again with <code>toolChoice: 'none'</code> so it must answer.</li>
          <li>Return <code>{ text, calls }</code> where <code>calls</code> is the list of tool names that ran, in order.</li>
        </ol>`,
      starter: `async function askOnce(question, shop) {
}

console.log(await askOnce('Where is order OL-1043?', AI.shop()));
console.log(await askOnce('Can I return a mattress?', AI.shop()));`,
      solution: `async function askOnce(question, shop) {
  const messages = [{ role: 'user', content: question }];
  const first = await AI.chat({ tools: shop.tools, messages });
  if (first.stopReason !== 'tool_use') return { text: first.text, calls: [] };
  messages.push({ role: 'assistant', content: first.text, toolCalls: first.toolCalls });
  for (const call of first.toolCalls) {
    const out = shop.run(call.name, call.input);
    messages.push({ role: 'tool', toolCallId: call.id, content: out.content, isError: out.isError });
  }
  const final = await AI.chat({ tools: shop.tools, messages, toolChoice: 'none' });
  return { text: final.text, calls: first.toolCalls.map((c) => c.name) };
}

console.log(await askOnce('Where is order OL-1043?', AI.shop()));
console.log(await askOnce('Can I return a mattress?', AI.shop()));`,
      tests: `
        test('order status', async () => { const r = await askOnce('Where is order OL-1043?', AI.shop()); assertEqual(r.calls, ['get_order']); assert(r.text.includes('2026-12-16'), r.text); });
        test('a policy question uses search', async () => { const r = await askOnce('Can I return a mattress?', AI.shop()); assertEqual(r.calls, ['search_help']); assert(r.text.includes('[RET-02]'), r.text); });
        test('only one round, even when more could follow', async () => { const shop = AI.shop(); const r = await askOnce('My email is ana@example.com. Where is my latest order?', shop); assertEqual(r.calls, ['find_customer']); assertEqual(shop.calls.length, 1); });
        test('asks back when information is missing', async () => { const r = await askOnce('Where is my order?', AI.shop()); assertEqual(r.calls, []); assert(r.text.includes('email'), r.text); });
        test('a tool error is reported, not thrown', async () => { const r = await askOnce('Where is order OL-9999?', AI.shop()); assert(r.text.includes('No order OL-9999'), r.text); });
      `,
      hint: 'Two AI.chat calls at most. The second passes toolChoice: \'none\'.'
    }
  });
})();

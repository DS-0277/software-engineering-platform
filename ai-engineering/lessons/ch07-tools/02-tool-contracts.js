(function () {
  window.LESSONS.push({
    id: 'tool-contracts',
    title: 'Designing Tool Contracts',
    summary: 'Writing tools a model can use well: names and descriptions that act as prompts, tight input schemas, results that are short and useful, errors that teach the model how to recover, and choosing the right size and number of tools.',
    sections: [
      {
        heading: 'A tool is an interface for a new kind of user',
        html: `
          <p>A tool contract is an API whose caller is a model. That caller is fast and tireless, but it cannot read your code, cannot ask a colleague, and takes every word of the description literally. Most tool-use failures are contract failures:</p>
          <ul>
            <li>the model picks the <b>wrong tool</b> because two descriptions overlap;</li>
            <li>it sends <b>bad arguments</b> because the schema allowed anything;</li>
            <li>it <b>misreads the result</b> because the tool returned 4,000 lines of raw JSON;</li>
            <li>it <b>gives up</b> after an error that only said <code>500</code>.</li>
          </ul>
          <p>Design each tool as if writing documentation for a smart new hire on their first day, who will read nothing else.</p>`
      },
      {
        heading: 'Names and descriptions are prompts',
        html: `
          <table class="tbl">
            <tr><th>Weak</th><th>Strong</th><th>Why</th></tr>
            <tr><td><code>lookup</code></td><td><code>get_order</code></td><td>A verb plus a noun says what it does and to what.</td></tr>
            <tr><td>"Gets data."</td><td>"Get one order by its order id (like OL-1042): item, total, status and delivery date."</td><td>Says the input, its format, and what comes back.</td></tr>
            <tr><td>"Refund tool."</td><td>"Refund money for an order to the original payment method. Moves money and cannot be undone."</td><td>Warns about the side effect, so the model is careful.</td></tr>
            <tr><td><code>search</code> and <code>find</code></td><td><code>search_help</code> and <code>find_customer</code></td><td>No two tools should sound alike.</td></tr>
          </table>
          <p>A good description answers four questions: <b>what</b> it does, <b>when</b> to use it (and when to use another tool instead), <b>what the inputs mean</b> with an example, and <b>what it returns</b>. Group related tools with a prefix (<code>orders_get</code>, <code>orders_list</code>) once you have many.</p>
          <p>Try it below. The toy model picks a tool by matching the question\'s words against names and descriptions, much like a real model leans on them. Switch between a vague and a clear tool set and watch which tool each question lands on.</p>`
      },
      {
        heading: 'Schemas that leave no room for guessing',
        html: `
          <p>The input schema is both an instruction to the model and a contract you enforce in code. Make invalid input impossible to express:</p>
          <ul>
            <li><b>Required fields</b> listed; <code>additionalProperties: false</code> so invented fields are rejected.</li>
            <li><b>Enums</b> for fixed choices: <code>reason: 'damaged' | 'late' | 'unwanted' | 'other'</code>, not free text.</li>
            <li><b>Formats and patterns</b> for ids, emails and dates: <code>^OL-\\\\d{4}$</code>, ISO dates like <code>2026-12-14</code>.</li>
            <li><b>Ranges</b>: <code>minimum</code>, <code>maximum</code>, string lengths.</li>
            <li><b>A description on every field</b>, with an example and the unit (pounds or pence?).</li>
            <li><b>Few, flat parameters.</b> Deeply nested objects are where models make mistakes.</li>
          </ul>
          <p>Many APIs offer a <b>strict</b> mode that makes the model\'s arguments always match the schema. Use it when available, and <b>validate anyway</b>: the schema does not know that OL-1042 belongs to a different customer.</p>`,
        examples: [
          {
            code: `const getOrder = AI.shop().tools.find((t) => t.name === 'get_order');
for (const input of [{ order_id: 'OL-1042' }, { order_id: '1042' }, {}, { order_id: 'OL-1042', include_history: true }]) {
  console.log(JSON.stringify(input), '→', AI.validate(getOrder.inputSchema, input));
}`
          }
        ]
      },
      {
        heading: 'Results the model can use',
        html: `
          <p>Whatever a tool returns goes straight into the context window. Shape it for a reader with limited attention:</p>
          <ul>
            <li><b>Return what matters</b>, not the whole database row. Twenty fields of internal flags waste tokens and distract.</li>
            <li><b>Include ids the model will need next</b> (an order id from a customer lookup), so it can chain calls.</li>
            <li><b>Human-friendly values</b>: names over opaque UUIDs where possible; dates in ISO format; amounts with their currency.</li>
            <li><b>Cap the size.</b> Paginate lists ("showing 10 of 240; pass page: 2 for more"), truncate long text, and say that you did.</li>
            <li><b>A one-line summary</b> next to the structured data helps the model and your logs. The shop\'s tools return a <code>summary</code> field.</li>
          </ul>`,
        examples: [
          {
            code: `const shop = AI.shop();
const r = shop.run('find_customer', { email: 'ana@example.com' });
console.log(r.content.length, 'characters:', r.content);
console.log('≈ tokens:', AI.countTokens(r.content));`
          }
        ]
      },
      {
        heading: 'Errors that teach',
        html: `
          <p>A tool error is a message to the model. Return it as a normal tool result marked <code>isError: true</code>, with words the model can act on:</p>
          <table class="tbl">
            <tr><th>Useless</th><th>Useful</th></tr>
            <tr><td><code>Error 404</code></td><td>"No order OL-9999. Order ids look like OL-1042; ask the customer to check their confirmation email."</td></tr>
            <tr><td><code>ValidationError</code></td><td>"order_id "1043" does not match ^OL-\\d{4}$"</td></tr>
            <tr><td><code>Internal error</code></td><td>"The order service is not responding. Try again in a minute, or tell the customer you will follow up by email."</td></tr>
          </table>
          <p>Good error text lets the model <b>fix the call</b> (add the prefix), <b>ask the user</b> (for the right id), or <b>stop gracefully</b>. Never put stack traces, SQL or secrets in a tool result: the model may repeat them to the user.</p>`
      },
      {
        heading: 'How big should a tool be?',
        html: `
          <p>Tools that mirror every API endpoint push work onto the model: to answer "where is my latest order?" it must list customers, filter, list orders, sort and fetch. Each hop costs a round trip and is a chance to go wrong.</p>
          <ul>
            <li><b>Shape tools around tasks</b>, not endpoints: <code>get_latest_order(email)</code> may beat three low-level tools for a support bot.</li>
            <li><b>But keep side effects separate</b>: a read tool should never also write. The model and your approval rules must be able to tell them apart (Lesson 7.4).</li>
            <li><b>Keep the set small</b>: a dozen focused tools beat sixty. If you truly need many, load a relevant subset per request (tool search or routing).</li>
          </ul>`,
        tip: 'Write three realistic user requests for every new tool and check, with real model calls, that the model picks it and fills it correctly. Tool contracts deserve evals too (Chapter 9).'
      }
    ],
    mistakes: [
      'Two tools with overlapping names or descriptions, so the model picks the wrong one.',
      'Free-text parameters where an enum, pattern or number would remove ambiguity.',
      'Returning huge raw payloads that flood the context window.',
      'Error messages like "500" that give the model nothing to act on.',
      'Leaking stack traces, internal ids or secrets in tool results.',
      'One tool that both reads and writes, hiding a side effect behind an innocent name.'
    ],
    recap: [
      'A tool contract is an API whose caller is a model: name, description and schema are its whole documentation.',
      'Descriptions say what, when, what the inputs mean, and what comes back, with an example.',
      'Schemas use required fields, enums, patterns, ranges and additionalProperties: false; validate in code anyway.',
      'Results are short, structured, include the ids needed next, and are capped or paginated.',
      'Errors are tool results with isError: true and words that tell the model how to recover.'
    ],
    exercises: [
      {
        id: 'tk-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Good or weak contract?',
        instructions: '<p>Sort each design choice.</p>',
        buckets: ['Good contract', 'Weak contract'],
        items: [
          { text: 'reason is an enum: damaged, late, unwanted, other', bucket: 'Good contract', why: 'A fixed set of choices is easy to fill and to check.' },
          { text: 'A tool named "process" that takes a free-text "action"', bucket: 'Weak contract', why: 'The model must guess what the tool does and how to describe the action.' },
          { text: 'List results capped at 10, with "page: 2 for more"', bucket: 'Good contract', why: 'Keeps the context small and says how to get more.' },
          { text: 'Error text: "Error 404"', bucket: 'Weak contract', why: 'Gives the model nothing to act on.' },
          { text: 'additionalProperties: false on every input', bucket: 'Good contract', why: 'Invented fields are rejected instead of ignored silently.' },
          { text: 'get_customer also updates the customer\'s last-seen date', bucket: 'Weak contract', why: 'A read tool with a hidden write breaks approval rules.' },
          { text: 'The amount field says "in pounds, e.g. 12.50"', bucket: 'Good contract', why: 'Units and an example prevent pounds-versus-pence mistakes.' },
          { text: 'Returns the full 80-field database row', bucket: 'Weak contract', why: 'Wastes tokens and distracts the model.' }
        ],
        hint: 'Ask: could a careful newcomer use this correctly with nothing else to read?'
      },
      {
        id: 'tk-tokens',
        kind: 'estimate',
        title: 'What do tool definitions cost?',
        instructions: '<p>An assistant sends 40 tool definitions with every request, about 300 tokens each. It handles 50,000 model calls a day, and input costs $1 per million tokens. How many dollars a day go on tool definitions alone?</p>',
        answer: 600,
        range: [540, 660],
        unit: 'dollars',
        steps: ['40 × 300 = 12,000 tokens of definitions per call', '12,000 × 50,000 = 600 million tokens a day', '600 × $1 = $600 a day'],
        hint: 'Tokens per call, times calls, divided by a million.'
      },
      {
        id: 'tk-lint',
        title: 'Lint a tool definition',
        instructions: `<p>Write <code>lintTool(def)</code> that returns a list of problems (strings, in this order of checks) for a tool definition <code>{ name, description, inputSchema }</code>:</p>
          <ol>
            <li><code>'name must be snake_case'</code> unless the name matches <code>/^[a-z][a-z0-9]*(_[a-z0-9]+)+$/</code> (lowercase words joined by underscores, at least two words, like <code>get_order</code>).</li>
            <li><code>'description too short'</code> if the description is missing or under 30 characters.</li>
            <li><code>'schema must set additionalProperties: false'</code> unless <code>inputSchema.additionalProperties === false</code>.</li>
            <li>For each property, in order, without a <code>description</code> and without an <code>enum</code>: <code>'describe parameter NAME'</code>.</li>
          </ol>
          <p>A clean tool returns <code>[]</code>.</p>`,
        starter: `function lintTool(def) {
}

console.log(lintTool({ name: 'lookup', description: 'Gets data.', inputSchema: { type: 'object', properties: { id: { type: 'string' } } } }));`,
        solution: `function lintTool(def) {
  const problems = [];
  if (!/^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(def.name || '')) problems.push('name must be snake_case');
  if (!def.description || def.description.length < 30) problems.push('description too short');
  const schema = def.inputSchema || {};
  if (schema.additionalProperties !== false) problems.push('schema must set additionalProperties: false');
  for (const [name, prop] of Object.entries(schema.properties || {})) {
    if (!prop.description && !prop.enum) problems.push('describe parameter ' + name);
  }
  return problems;
}

console.log(lintTool({ name: 'lookup', description: 'Gets data.', inputSchema: { type: 'object', properties: { id: { type: 'string' } } } }));`,
        tests: `
          test('weak tool', () => assertEqual(lintTool({ name: 'lookup', description: 'Gets data.', inputSchema: { type: 'object', properties: { id: { type: 'string' } } } }), ['name must be snake_case', 'description too short', 'schema must set additionalProperties: false', 'describe parameter id']));
          test('clean tool', () => assertEqual(lintTool({ name: 'get_order', description: 'Get one order by its order id, like OL-1042.', inputSchema: { type: 'object', properties: { order_id: { type: 'string', description: 'like OL-1042' } }, additionalProperties: false } }), []));
          test('enum counts as described', () => assertEqual(lintTool({ name: 'set_reason', description: 'Set the reason on a refund request, as one of four codes.', inputSchema: { type: 'object', properties: { reason: { enum: ['a', 'b'] }, note: {} }, additionalProperties: false } }), ['describe parameter note']));
          test('camelCase and single words are not snake_case', () => { assertEqual(lintTool({ name: 'getOrder', description: 'x'.repeat(40), inputSchema: { additionalProperties: false } }), ['name must be snake_case']); assertEqual(lintTool({ name: 'orders', description: 'x'.repeat(40), inputSchema: { additionalProperties: false } }), ['name must be snake_case']); });
          test('the shop get_order tool passes', () => assertEqual(lintTool(AI.shop().tools[2]), []));
        `,
        hint: 'Four checks in order; Object.entries keeps property order.'
      }
    ],
    quiz: [
      { q: 'What does the model use to choose between tools?', options: ['Their names, descriptions and schemas', 'Their source code', 'How fast they run', 'Alphabetical order'], answer: 0, explain: 'That is everything it is shown.' },
      { q: 'A refund reason is free text and the model writes "it broke lol". Best fix?', options: ['Ask the model to be formal', 'An enum of allowed reasons', 'A longer system prompt', 'Ignore the field'], answer: 1, explain: 'Make invalid values impossible.' },
      { q: 'Strict schema mode is on. Do you still need to validate in code?', options: ['No, never', 'Yes: the schema cannot check things like ownership or stock', 'Only for numbers', 'Only in tests'], answer: 1, explain: 'Shape is guaranteed; business rules are not.' },
      { q: 'A list tool can return 240 rows. What should it do?', options: ['Return them all', 'Return the first 10 and say how to get the next page', 'Return nothing', 'Return a random 10'], answer: 1, explain: 'Cap and paginate, and say so.' },
      { q: 'Which error helps the model recover?', options: ['"Error 404"', '"Not found"', '"No order OL-9999. Order ids look like OL-1042; ask the customer to check their email."', 'A stack trace'], answer: 2, explain: 'It says what was wrong and what to do.' },
      { q: 'Why keep read and write tools separate?', options: ['It is faster', 'So approval rules and the model can tell harmless calls from side effects', 'APIs require it', 'To save tokens'], answer: 1, explain: 'A hidden write defeats every safeguard built on tool type.' }
    ],
    project: {
      id: 'tk-project',
      title: 'A safe tool wrapper',
      instructions: `<p>Write <code>defineTool({ name, description, inputSchema, handler, maxChars = 300 })</code> that returns <code>{ name, description, inputSchema, call }</code>, where <code>call(input)</code> returns <code>{ content, isError }</code> and never throws:</p>
        <ol>
          <li>Validate with <code>AI.validate(inputSchema, input)</code>. If there are problems, return <code>isError: true</code> with content <code>'Invalid input: '</code> plus the problems joined by <code>'; '</code>, without calling the handler.</li>
          <li>Run <code>handler(input)</code>. If it throws, return <code>isError: true</code> with the error\'s message.</li>
          <li>Turn the result into text: strings stay as they are, anything else goes through <code>JSON.stringify</code>.</li>
          <li>If the text is longer than <code>maxChars</code>, keep the first <code>maxChars</code> characters and add <code>' … [truncated N chars]'</code> where N is how many were cut.</li>
        </ol>`,
      starter: `function defineTool({ name, description, inputSchema, handler, maxChars = 300 }) {
}

const echo = defineTool({ name: 'echo_text', description: 'Return the text you are given, unchanged.', inputSchema: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'], additionalProperties: false }, handler: (i) => i.text });
console.log(echo.call({ text: 'hello' }), echo.call({}));`,
      solution: `function defineTool({ name, description, inputSchema, handler, maxChars = 300 }) {
  function call(input) {
    const problems = AI.validate(inputSchema, input);
    if (problems.length) return { content: 'Invalid input: ' + problems.join('; '), isError: true };
    let result;
    try {
      result = handler(input);
    } catch (e) {
      return { content: e.message, isError: true };
    }
    let text = typeof result === 'string' ? result : JSON.stringify(result);
    if (text.length > maxChars) text = text.slice(0, maxChars) + ' … [truncated ' + (text.length - maxChars) + ' chars]';
    return { content: text, isError: false };
  }
  return { name, description, inputSchema, call };
}

const echo = defineTool({ name: 'echo_text', description: 'Return the text you are given, unchanged.', inputSchema: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'], additionalProperties: false }, handler: (i) => i.text });
console.log(echo.call({ text: 'hello' }), echo.call({}));`,
      tests: `
        const schema = { type: 'object', properties: { text: { type: 'string' } }, required: ['text'], additionalProperties: false };
        const echo = defineTool({ name: 'echo_text', description: 'd', inputSchema: schema, handler: (i) => i.text });
        test('keeps the definition', () => { assertEqual(echo.name, 'echo_text'); assertEqual(echo.inputSchema, schema); });
        test('runs and returns text', () => assertEqual(echo.call({ text: 'hi' }), { content: 'hi', isError: false }));
        test('validation error without calling the handler', () => { let ran = false; const t = defineTool({ name: 'a_b', description: 'd', inputSchema: schema, handler: () => { ran = true; } }); assertEqual(t.call({ text: 1, extra: 2 }), { content: 'Invalid input: text must be a string; unknown field extra', isError: true }); assertEqual(ran, false); });
        test('handler errors become results', () => assertEqual(defineTool({ name: 'a_b', description: 'd', inputSchema: schema, handler: () => { throw new Error('service down'); } }).call({ text: 'x' }), { content: 'service down', isError: true }));
        test('objects become JSON', () => assertEqual(defineTool({ name: 'a_b', description: 'd', inputSchema: schema, handler: (i) => ({ n: i.text.length }) }).call({ text: 'abc' }).content, '{"n":3}'));
        test('long results are truncated and say so', () => assertEqual(defineTool({ name: 'a_b', description: 'd', inputSchema: schema, handler: (i) => i.text.repeat(10), maxChars: 12 }).call({ text: 'abcd' }).content, 'abcdabcdabcd … [truncated 28 chars]'));
      `,
      hint: 'Validate, then try/catch the handler, then stringify and cut.'
    }
  });
})();

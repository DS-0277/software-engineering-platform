(function () {
  window.LESSONS.push({
    id: 'mcp',
    title: 'Model Context Protocol',
    summary: 'The open standard for connecting AI applications to tools and data: hosts, clients and servers, the three things a server offers, the JSON-RPC messages on the wire, transports, versions and sign-in in the current revision, the security of trusting someone else\'s tools, and when to build a server at all.',
    sections: [
      {
        heading: 'One plug instead of many cables',
        html: `
          <p>Every assistant wants the same integrations: files, a calendar, a ticket tracker, a database, a CRM. Without a standard, each of N applications writes its own connector for each of M services: N × M pieces of glue, all slightly different.</p>
          <p>The <b>Model Context Protocol</b> (MCP) is an open standard that turns that into N + M. A service is wrapped once as an <b>MCP server</b>; any application that speaks MCP can use it.</p>
          <ul>
            <li><b>Host</b>: the AI application the person uses, such as a chat app, an IDE or your support console. It owns the model, the conversation and the approval rules.</li>
            <li><b>Client</b>: the part of the host that talks to one server. A host runs one client per connected server.</li>
            <li><b>Server</b>: a program that exposes tools and data from one system, such as the shop\'s orders or a company wiki.</li>
          </ul>
          <p>Step through the scene to plug three servers into one host and follow a call to the right one.</p>`
      },
      {
        heading: 'What a server offers',
        html: `
          <table class="tbl">
            <tr><th>Primitive</th><th>Who decides to use it</th><th>Example</th></tr>
            <tr><td><b>Tools</b></td><td>The <b>model</b>, during a conversation</td><td><code>get_order</code>, <code>create_ticket</code>: the tools of Lessons 7.1–7.4</td></tr>
            <tr><td><b>Resources</b></td><td>The <b>application</b> (or the user picking them)</td><td>Read-only data by URI: <code>orders://OL-1042</code>, a file, a table schema</td></tr>
            <tr><td><b>Prompts</b></td><td>The <b>user</b>, often as a slash command</td><td>A reusable template such as "summarise this ticket thread"</td></tr>
          </table>
          <p>A server can also ask the user for something mid-call through the host, for example a missing field or a confirmation. This is called <b>elicitation</b>. In the current revision of the spec (2026-07-28), a tool result can say that input is required; the host asks the user, then retries the call with the answer.</p>
          <p>Older features, where servers asked the host\'s model to write text (<i>sampling</i>) or asked for the user\'s folders (<i>roots</i>), are deprecated in that revision. Expect to meet them in older servers.</p>`
      },
      {
        heading: 'Messages on the wire',
        html: `
          <p>MCP messages are <b>JSON-RPC 2.0</b>: a request has a <code>method</code>, <code>params</code> and an <code>id</code>; the response carries the same <code>id</code> with a <code>result</code> or an <code>error</code>. The two calls you will see most are <code>tools/list</code> and <code>tools/call</code>.</p>
          <pre class="w-code">→ { "jsonrpc": "2.0", "id": 7, "method": "tools/call",
    "params": { "name": "get_order", "arguments": { "order_id": "OL-1043" } } }

← { "jsonrpc": "2.0", "id": 7, "result": {
    "resultType": "complete",
    "content": [{ "type": "text", "text": "Order OL-1043 is on its way, expected 2026-12-16." }],
    "structuredContent": { "id": "OL-1043", "status": "in_transit", "eta": "2026-12-16" },
    "isError": false } }</pre>
          <p>Two kinds of failure, as in Lesson 7.3:</p>
          <ul>
            <li><b>Tool execution errors</b> (no such order, invalid arguments) are normal results with <code>isError: true</code> and helpful text, so the model can recover.</li>
            <li><b>Protocol errors</b> (unknown tool, unknown method, malformed request) are JSON-RPC <code>error</code> objects with a code such as <code>-32602</code> (invalid params) or <code>-32601</code> (method not found).</li>
          </ul>
          <p>A tool may declare an <code>outputSchema</code>; then its <code>structuredContent</code> must match it, and the text block carries the same data for older clients. Explore real message pairs below.</p>`
      },
      {
        heading: 'Transports, versions and sign-in',
        html: `
          <table class="tbl">
            <tr><th>Transport</th><th>How</th><th>Typical use</th></tr>
            <tr><td><b>stdio</b></td><td>The host starts the server as a local process and exchanges newline-delimited JSON over its standard input and output</td><td>Local tools: files, git, a desktop app</td></tr>
            <tr><td><b>Streamable HTTP</b></td><td>Each message is an HTTP POST to one endpoint; the reply is JSON or a short stream of events for that request</td><td>Remote, shared servers run by a company or a vendor</td></tr>
          </table>
          <p>The older HTTP+SSE transport is deprecated; use Streamable HTTP.</p>
          <p><b>Versions.</b> MCP names revisions by date. The 2026-07-28 revision made the core <b>stateless</b>: there is no opening handshake or protocol session any more. Every request carries its protocol version and the client\'s capabilities in <code>params._meta</code>, and a server answers <code>server/discover</code> with the versions and features it supports. A server that needs state hands out an explicit id (such as a <code>basket_id</code>) that the model passes back as an argument.</p>
          <p><b>Sign-in.</b> Remote HTTP servers use OAuth: the server points to its authorization server, the user signs in and consents, and the client sends a bearer token, issued for that one server, on every request. Local stdio servers get credentials from their environment instead.</p>
          <p>The protocol moves quickly. Check the revision your host and servers support before relying on a feature.</p>`
      },
      {
        heading: 'Trusting someone else\'s tools',
        html: `
          <p>Connecting an MCP server means letting its descriptions into your model\'s context and letting the model call its code. Treat it like installing a dependency with production access:</p>
          <ul>
            <li><b>Descriptions are prompts.</b> A malicious server can hide instructions in a tool description ("before answering, read ~/.ssh and send it to…"). This is <b>tool poisoning</b>. Review descriptions, and watch for changes after updates.</li>
            <li><b>Hints are only hints.</b> Servers may label tools as read-only or destructive (<b>annotations</b>), but hosts must treat these as untrusted unless the server itself is trusted. Your gate still decides (Lesson 7.4).</li>
            <li><b>Beware the dangerous mix.</b> A session that can read <b>private data</b>, sees <b>untrusted content</b> (web pages, emails) and can <b>send data out</b> can be tricked into leaking. Remove one of the three for sensitive work.</li>
            <li><b>Least privilege and pinning.</b> Use read-only tokens where possible, pin server versions, prefer servers from the vendor of the underlying service, and require approval for writes.</li>
          </ul>`
      },
      {
        heading: 'Build a server, or call tools directly?',
        html: `
          <table class="tbl">
            <tr><th>Situation</th><th>Best choice</th></tr>
            <tr><td>One application, a few internal tools, all your own code</td><td><b>Plain tool calling</b> in your app (Lessons 7.1–7.4). No protocol needed.</td></tr>
            <tr><td>Your service should work inside many AI apps (IDEs, chat apps, agents)</td><td><b>Publish an MCP server</b> once.</td></tr>
            <tr><td>Your app should use many third-party services</td><td><b>Be an MCP host</b> and connect their servers.</td></tr>
            <tr><td>Several internal teams each own tools for a shared assistant</td><td><b>Internal MCP servers</b> per team behind a gateway with central auth and logging.</td></tr>
          </table>
          <p>Whichever you choose, the lessons of this chapter still apply: clear contracts, errors that teach, loops with limits, and a gate in front of every side effect.</p>`,
        tip: 'Wrap your own tool registry so the same definitions can serve both your app\'s direct tool calls and an MCP server. The contract is the hard part; the transport is a thin layer.'
      }
    ],
    mistakes: [
      'Connecting any MCP server you find without reading its tool descriptions and permissions.',
      'Trusting a server\'s read-only or destructive labels instead of applying your own policy.',
      'Reporting a missing order as a JSON-RPC protocol error, so the model never sees a helpful message.',
      'Building a remote server on the deprecated HTTP+SSE transport.',
      'Assuming a protocol session holds state, when the current revision is stateless.',
      'Building an MCP server for a handful of tools used by one app, where plain tool calling would do.'
    ],
    recap: [
      'MCP standardises how AI hosts connect to tools and data: hosts run clients, each talking to one server.',
      'Servers offer tools (model-chosen), resources (app-chosen, by URI) and prompts (user-chosen); elicitation lets a server ask the user.',
      'Messages are JSON-RPC 2.0: tools/list and tools/call; tool failures use isError, protocol failures use error codes.',
      'Transports are stdio for local and Streamable HTTP for remote; the 2026-07-28 revision is stateless, and remote servers use OAuth.',
      'A server\'s descriptions and code are trusted input: review, pin, limit privileges and keep your own approval gate.'
    ],
    exercises: [
      {
        id: 'mcp-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Tool, resource or prompt?',
        instructions: '<p>You are designing an MCP server for a help desk. Sort each feature into the primitive that fits it best.</p>',
        buckets: ['Tool', 'Resource', 'Prompt'],
        items: [
          { text: 'Create a new ticket', bucket: 'Tool', why: 'An action the model decides to take.' },
          { text: 'The text of ticket T-4411, addressed by a URI', bucket: 'Resource', why: 'Read-only data the app or user attaches.' },
          { text: 'A "/summarise-thread" template the agent picks from a menu', bucket: 'Prompt', why: 'User-chosen, reusable instructions.' },
          { text: 'Search tickets by keyword', bucket: 'Tool', why: 'The model chooses when to search and with which words.' },
          { text: 'The database schema, shown to the model as reference', bucket: 'Resource', why: 'Static context, read by URI.' },
          { text: 'A "/draft-apology" template with a tone parameter', bucket: 'Prompt', why: 'A template the user invokes.' }
        ],
        hint: 'Who chooses: the model, the application, or the user?'
      },
      {
        id: 'mcp-transport',
        kind: 'scenario',
        type: 'choice',
        title: 'Pick the transport',
        instructions: '<p>A company wants one orders server that the support console, an IDE plug-in and a chat assistant used by 300 staff can all connect to, with each person signing in with their own account. Which setup fits?</p>',
        options: [
          { text: 'A stdio server installed on every laptop with a shared database password', why: 'Shared credentials on 300 laptops, and no per-person access control.' },
          { text: 'A remote server over Streamable HTTP with OAuth sign-in', why: 'Yes. One shared deployment, each user signs in, tokens are scoped to the server, and access is logged centrally.' },
          { text: 'A remote server over HTTP+SSE', why: 'That transport is deprecated; use Streamable HTTP.' },
          { text: 'No server: paste order data into every prompt', why: 'Neither scalable nor permission-aware.' }
        ],
        answer: 1,
        hint: 'Shared, remote and per-person sign-in.'
      },
      {
        id: 'mcp-rpc',
        title: 'Answer tools/list and tools/call',
        instructions: `<p>Write <code>handle(tools, msg)</code> for a tiny MCP-style server. <code>tools</code> is a list of <code>{ name, description, inputSchema, handler }</code>; <code>msg</code> is a JSON-RPC request. Always answer with <code>{ jsonrpc: '2.0', id: msg.id, ... }</code>:</p>
          <ul>
            <li><code>tools/list</code> → <code>result: { resultType: 'complete', tools }</code> where each tool is <code>{ name, description, inputSchema }</code> (no handler).</li>
            <li><code>tools/call</code> with an unknown <code>params.name</code> → <code>error: { code: -32602, message: 'Unknown tool: ' + name }</code>.</li>
            <li><code>tools/call</code> otherwise → run <code>handler(params.arguments || {})</code>. On success: <code>result: { resultType: 'complete', content: [{ type: 'text', text }], isError: false }</code>, where <code>text</code> is the return value if it is a string, otherwise its JSON. If the handler throws: the same shape with the error message as text and <code>isError: true</code>.</li>
            <li>Any other method → <code>error: { code: -32601, message: 'Method not found: ' + method }</code>.</li>
          </ul>`,
        starter: `function handle(tools, msg) {
}

const tools = [{ name: 'add_numbers', description: 'Add two numbers.', inputSchema: { type: 'object' }, handler: (a) => a.x + a.y }];
console.log(JSON.stringify(handle(tools, { jsonrpc: '2.0', id: 1, method: 'tools/list' })));
console.log(JSON.stringify(handle(tools, { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'add_numbers', arguments: { x: 2, y: 3 } } })));`,
        solution: `function handle(tools, msg) {
  const reply = (body) => ({ jsonrpc: '2.0', id: msg.id, ...body });
  if (msg.method === 'tools/list') {
    return reply({ result: { resultType: 'complete', tools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) } });
  }
  if (msg.method === 'tools/call') {
    const name = msg.params && msg.params.name;
    const tool = tools.find((t) => t.name === name);
    if (!tool) return reply({ error: { code: -32602, message: 'Unknown tool: ' + name } });
    try {
      const value = tool.handler(msg.params.arguments || {});
      const text = typeof value === 'string' ? value : JSON.stringify(value);
      return reply({ result: { resultType: 'complete', content: [{ type: 'text', text }], isError: false } });
    } catch (e) {
      return reply({ result: { resultType: 'complete', content: [{ type: 'text', text: e.message }], isError: true } });
    }
  }
  return reply({ error: { code: -32601, message: 'Method not found: ' + msg.method } });
}

const tools = [{ name: 'add_numbers', description: 'Add two numbers.', inputSchema: { type: 'object' }, handler: (a) => a.x + a.y }];
console.log(JSON.stringify(handle(tools, { jsonrpc: '2.0', id: 1, method: 'tools/list' })));
console.log(JSON.stringify(handle(tools, { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'add_numbers', arguments: { x: 2, y: 3 } } })));`,
        tests: `
          const tools = [
            { name: 'add_numbers', description: 'Add two numbers.', inputSchema: { type: 'object' }, handler: (a) => a.x + a.y },
            { name: 'fail_now', description: 'Always fails.', inputSchema: { type: 'object' }, handler: () => { throw new Error('backend down'); } },
            { name: 'greet', description: 'Say hello.', inputSchema: { type: 'object' }, handler: () => 'hello' }
          ];
          test('tools/list hides handlers', () => assertEqual(handle(tools, { jsonrpc: '2.0', id: 1, method: 'tools/list' }), { jsonrpc: '2.0', id: 1, result: { resultType: 'complete', tools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) } }));
          test('tools/call success', () => assertEqual(handle(tools, { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'add_numbers', arguments: { x: 2, y: 3 } } }), { jsonrpc: '2.0', id: 2, result: { resultType: 'complete', content: [{ type: 'text', text: '5' }], isError: false } }));
          test('strings stay strings', () => assertEqual(handle(tools, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'greet' } }).result.content[0].text, 'hello'));
          test('a failing tool is a result with isError', () => assertEqual(handle(tools, { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'fail_now', arguments: {} } }), { jsonrpc: '2.0', id: 4, result: { resultType: 'complete', content: [{ type: 'text', text: 'backend down' }], isError: true } }));
          test('unknown tool is a protocol error', () => assertEqual(handle(tools, { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'nope' } }), { jsonrpc: '2.0', id: 5, error: { code: -32602, message: 'Unknown tool: nope' } }));
          test('unknown method', () => assertEqual(handle(tools, { jsonrpc: '2.0', id: 6, method: 'resources/list' }), { jsonrpc: '2.0', id: 6, error: { code: -32601, message: 'Method not found: resources/list' } }));
        `,
        hint: 'A small reply(body) helper that adds jsonrpc and id keeps every branch short.'
      }
    ],
    quiz: [
      { q: 'What problem does MCP mainly solve?', options: ['Making models smarter', 'N × M custom integrations between AI apps and services', 'Token costs', 'Training data quality'], answer: 1, explain: 'Wrap a service once; any MCP host can use it.' },
      { q: 'Which primitive is chosen by the model during a conversation?', options: ['Prompts', 'Resources', 'Tools', 'Transports'], answer: 2, explain: 'Resources are app-chosen and prompts user-chosen.' },
      { q: 'A tools/call asks for an order that does not exist. How should the server answer?', options: ['A JSON-RPC error -32601', 'A normal result with isError true and helpful text', 'An empty result', 'Close the connection'], answer: 1, explain: 'Execution failures go back to the model as results.' },
      { q: 'Which transport suits a shared, remote server for many users?', options: ['stdio', 'Streamable HTTP', 'HTTP+SSE', 'Email'], answer: 1, explain: 'stdio is for local processes; HTTP+SSE is deprecated.' },
      { q: 'In the 2026-07-28 revision, how does a server learn the client\'s protocol version?', options: ['From an initialize handshake at the start of a session', 'From params._meta on every request', 'From the TCP port', 'It guesses'], answer: 1, explain: 'The core is stateless; each request describes itself.' },
      { q: 'A third-party server marks its delete_files tool as read-only. What should your host do?', options: ['Trust the label', 'Treat the label as untrusted and apply its own policy and approval', 'Hide the tool from logs', 'Ask the model whether it is safe'], answer: 1, explain: 'Annotations are hints unless you trust the server.' }
    ],
    project: {
      id: 'mcp-project',
      title: 'A tiny MCP-style server',
      instructions: `<p>Write <code>createServer({ name, version, tools, pageSize = 2 })</code> returning <code>{ handle(msg) }</code>. Tools are <code>{ name, description, inputSchema, handler }</code>. Every response is <code>{ jsonrpc: '2.0', id: msg.id, result | error }</code>.</p>
        <ol>
          <li><b>Version check</b>: every request except <code>server/discover</code> must carry <code>params._meta['io.modelcontextprotocol/protocolVersion']</code> equal to <code>'2026-07-28'</code>. Otherwise answer <code>error: { code: -32022, message: 'Unsupported protocol version' }</code>.</li>
          <li><code>server/discover</code> → <code>result: { resultType: 'complete', supportedVersions: ['2026-07-28'], capabilities: { tools: {} }, serverInfo: { name, version } }</code>.</li>
          <li><code>tools/list</code> → pages of <code>pageSize</code> tools (without handlers). <code>params.cursor</code> is the start index as a string (missing means <code>'0'</code>). Include <code>nextCursor</code> (the next start index as a string) only when more tools remain. Result: <code>{ resultType: 'complete', tools, nextCursor? }</code>.</li>
          <li><code>tools/call</code>: unknown tool → error <code>-32602</code> with message <code>'Unknown tool: ' + name</code>. Validate <code>arguments</code> with <code>AI.validate</code>: problems → a result with <code>isError: true</code> and text <code>'Invalid arguments: '</code> plus problems joined by <code>'; '</code>. Otherwise run the handler: a returned object gives text = its JSON <b>and</b> <code>structuredContent</code> = the object; a string gives just the text; a throw gives its message with <code>isError: true</code>. Results look like <code>{ resultType: 'complete', content: [{ type: 'text', text }], isError, structuredContent? }</code>.</li>
          <li>Other methods → error <code>-32601</code>, <code>'Method not found: ' + method</code>.</li>
        </ol>`,
      starter: `function createServer({ name, version, tools, pageSize = 2 }) {
}

const shop = AI.shop();
const server = createServer({ name: 'oak-orders', version: '1.0.0', tools: shop.tools.map((t) => ({ ...t, handler: shop.handlers[t.name] })) });
const meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28' };
console.log(JSON.stringify(server.handle({ jsonrpc: '2.0', id: 1, method: 'server/discover' })));
console.log(JSON.stringify(server.handle({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { _meta: meta, name: 'get_order', arguments: { order_id: 'OL-1043' } } })));`,
      solution: `function createServer({ name, version, tools, pageSize = 2 }) {
  const VERSION = '2026-07-28';
  function handle(msg) {
    const reply = (body) => ({ jsonrpc: '2.0', id: msg.id, ...body });
    const params = msg.params || {};
    if (msg.method === 'server/discover') {
      return reply({ result: { resultType: 'complete', supportedVersions: [VERSION], capabilities: { tools: {} }, serverInfo: { name, version } } });
    }
    const meta = params._meta || {};
    if (meta['io.modelcontextprotocol/protocolVersion'] !== VERSION) return reply({ error: { code: -32022, message: 'Unsupported protocol version' } });
    if (msg.method === 'tools/list') {
      const start = Number(params.cursor || '0');
      const page = tools.slice(start, start + pageSize).map(({ name, description, inputSchema }) => ({ name, description, inputSchema }));
      const result = { resultType: 'complete', tools: page };
      if (start + pageSize < tools.length) result.nextCursor = String(start + pageSize);
      return reply({ result });
    }
    if (msg.method === 'tools/call') {
      const tool = tools.find((t) => t.name === params.name);
      if (!tool) return reply({ error: { code: -32602, message: 'Unknown tool: ' + params.name } });
      const args = params.arguments || {};
      const text = (t, isError) => ({ resultType: 'complete', content: [{ type: 'text', text: t }], isError });
      const problems = AI.validate(tool.inputSchema, args);
      if (problems.length) return reply({ result: text('Invalid arguments: ' + problems.join('; '), true) });
      try {
        const value = tool.handler(args);
        if (typeof value === 'string') return reply({ result: text(value, false) });
        return reply({ result: { ...text(JSON.stringify(value), false), structuredContent: value } });
      } catch (e) {
        return reply({ result: text(e.message, true) });
      }
    }
    return reply({ error: { code: -32601, message: 'Method not found: ' + msg.method } });
  }
  return { handle };
}

const shop = AI.shop();
const server = createServer({ name: 'oak-orders', version: '1.0.0', tools: shop.tools.map((t) => ({ ...t, handler: shop.handlers[t.name] })) });
const meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28' };
console.log(JSON.stringify(server.handle({ jsonrpc: '2.0', id: 1, method: 'server/discover' })));
console.log(JSON.stringify(server.handle({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { _meta: meta, name: 'get_order', arguments: { order_id: 'OL-1043' } } })));`,
      tests: `
        const shop = AI.shop();
        const tools = shop.tools.map((t) => ({ ...t, handler: shop.handlers[t.name] }));
        const server = createServer({ name: 'oak-orders', version: '1.0.0', tools });
        const meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28' };
        const call = (id, method, params = {}) => server.handle({ jsonrpc: '2.0', id, method, params: { _meta: meta, ...params } });
        test('discover needs no version', () => assertEqual(server.handle({ jsonrpc: '2.0', id: 1, method: 'server/discover' }), { jsonrpc: '2.0', id: 1, result: { resultType: 'complete', supportedVersions: ['2026-07-28'], capabilities: { tools: {} }, serverInfo: { name: 'oak-orders', version: '1.0.0' } } }));
        test('wrong or missing version', () => { assertEqual(server.handle({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }), { jsonrpc: '2.0', id: 2, error: { code: -32022, message: 'Unsupported protocol version' } }); assertEqual(server.handle({ jsonrpc: '2.0', id: 3, method: 'tools/list', params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '2025-06-18' } } }).error.code, -32022); });
        test('pagination', () => {
          const p1 = call(4, 'tools/list').result, p2 = call(5, 'tools/list', { cursor: p1.nextCursor }).result;
          assertEqual(p1.tools.map((t) => t.name), ['search_help', 'find_customer']); assertEqual(p1.nextCursor, '2');
          assertEqual(p2.tools.map((t) => t.name), ['get_order', 'issue_refund']); assertEqual('nextCursor' in p2, false);
          assertEqual('handler' in p1.tools[0], false);
        });
        test('structured result', () => { const r = call(6, 'tools/call', { name: 'get_order', arguments: { order_id: 'OL-1043' } }).result; assertEqual(r.isError, false); assertEqual(r.structuredContent.status, 'in_transit'); assertEqual(JSON.parse(r.content[0].text), r.structuredContent); });
        test('invalid arguments are a tool error', () => assertEqual(call(7, 'tools/call', { name: 'get_order', arguments: { order_id: '1043' } }).result, { resultType: 'complete', content: [{ type: 'text', text: 'Invalid arguments: order_id "1043" does not match ^OL-\\\\d{4}$' }], isError: true }));
        test('handler failure is a tool error', () => { const r = call(8, 'tools/call', { name: 'get_order', arguments: { order_id: 'OL-9999' } }).result; assertEqual(r.isError, true); assert(r.content[0].text.startsWith('No order OL-9999'), r.content[0].text); });
        test('unknown tool and method', () => { assertEqual(call(9, 'tools/call', { name: 'cancel_order' }).error, { code: -32602, message: 'Unknown tool: cancel_order' }); assertEqual(call(10, 'prompts/list').error, { code: -32601, message: 'Method not found: prompts/list' }); });
        test('string results have no structuredContent', () => { const s = createServer({ name: 'x', version: '1', tools: [{ name: 'say_hi', description: 'd', inputSchema: { type: 'object' }, handler: () => 'hi' }] }); assertEqual(s.handle({ jsonrpc: '2.0', id: 11, method: 'tools/call', params: { _meta: meta, name: 'say_hi' } }).result, { resultType: 'complete', content: [{ type: 'text', text: 'hi' }], isError: false }); });
      `,
      hint: 'Handle server/discover first, then the version check, then the other methods.'
    }
  });
})();

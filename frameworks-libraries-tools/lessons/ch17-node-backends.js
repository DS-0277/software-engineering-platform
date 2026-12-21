// Frameworks, Libraries & Tools · Chapter 17 · Node.js backend frameworks
// Express exercises run on the course's in-browser look-alike (lessons/00-fw-kit.js); the Bun/Deno/Hono lesson uses the
// browser's own Request and Response classes, which are the same web-standard classes those runtimes use.

window.LESSONS.push({
  id: 'nodebasics',
  title: 'Node.js essentials for backend work: the event loop, modules, streams and events',
  summary: 'What Node gives a backend framework: one thread with an event loop, non-blocking I/O through libuv, the microtask and timer queues, EventEmitter, streams with backpressure, process and environment, and why CPU-heavy work blocks everyone.',
  sections: [
    { heading: 'The problem', html: `<p>Express, Fastify, NestJS and Hono are all thin layers over Node.js. When a Node API "randomly" becomes slow for everyone, the cause is almost never the framework: it is a synchronous loop, a huge <code>JSON.parse</code>, a <code>bcrypt</code> call on the main thread, or a stream read into memory. Knowing how Node runs your code explains those problems and how the frameworks are built.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>One JavaScript thread.</b> Your code runs on a single thread. Each request handler runs to its next <code>await</code>, then yields.</li><li><b>Non-blocking I/O.</b> Network and file operations are handed to the operating system or libuv's thread pool; when they finish, a callback is queued.</li><li><b>The event loop</b> takes queued work in phases: timers (<code>setTimeout</code>), I/O callbacks, <code>setImmediate</code>, close callbacks. After each callback, all <b>microtasks</b> run (resolved promises, <code>queueMicrotask</code>), and <code>process.nextTick</code> runs even before those.</li><li><b>EventEmitter</b>: objects that emit named events (<code>server.on('request')</code>, <code>req.on('data')</code>, <code>process.on('SIGTERM')</code>).</li><li><b>Streams</b>: data in chunks (request bodies, files, responses). <code>pipeline(source, transform, destination)</code> handles <b>backpressure</b>: a slow client pauses a fast reader.</li><li><b>Modules</b>: ES modules (<code>import</code>, <code>"type": "module"</code>) or CommonJS (<code>require</code>), see Chapter 5.</li></ul><p>The 3D lab shows the loop handling three requests at once; the widget lets you predict the order of logs.</p>` },
    { heading: 'Under the hood', html: `<p>Node = V8 (runs JavaScript) + libuv (event loop, thread pool for files, DNS, crypto, zlib) + core modules (<code>http</code>, <code>fs</code>, <code>crypto</code>, <code>stream</code>). <code>http.createServer(fn)</code> calls <code>fn(req, res)</code> for each request: <code>req</code> is a readable stream, <code>res</code> a writable stream. Every framework wraps exactly that. While one handler runs a 200 ms synchronous loop, no other request on that process makes progress: that is "blocking the event loop". Fixes: make work async, chunk it, move it to <code>worker_threads</code> or a job queue, or scale with more processes (cluster, containers).</p>` },
    { heading: 'Worked example', html: `<pre><code>import http from 'node:http';
import { pipeline } from 'node:stream/promises';
import fs from 'node:fs';

console.log('1 sync');
setTimeout(() =&gt; console.log('4 timer'), 0);
Promise.resolve().then(() =&gt; console.log('3 microtask'));
process.nextTick(() =&gt; console.log('2 nextTick'));
// prints 1, 2, 3, 4

const server = http.createServer(async (req, res) =&gt; {        // what Express wraps
  if (req.url === '/report.csv') {
    res.setHeader('Content-Type', 'text/csv');
    await pipeline(fs.createReadStream('big-report.csv'), res);  // streamed, constant memory
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true }));
});
server.listen(process.env.PORT ?? 3000);

// ❌ blocks every request for ~2 s
// app.get('/slow', (req, res) =&gt; { let x = 0; for (let i = 0; i &lt; 3e9; i++) x += i; res.json(x); });</code></pre>` },
    { heading: 'In real tools', html: `<p>Node LTS versions (even numbers) are what production uses; version managers (nvm, fnm, Volta) switch between them. <code>node --watch</code> restarts on changes (or nodemon, tsx watch). Profiling: <code>node --inspect</code> with Chrome DevTools, clinic.js, <code>--cpu-prof</code>. Monitoring event-loop delay: <code>perf_hooks.monitorEventLoopDelay</code>, or your APM (Datadog, New Relic). Alternatives that keep the same model: Bun and Deno (lesson 17.6).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>CPU-heavy work (image resizing, hashing with sync APIs, huge JSON) in a request handler.</li><li><code>fs.readFileSync</code> inside handlers.</li><li>Reading a whole upload into memory instead of streaming.</li><li>Forgetting <code>await</code>, so errors become unhandled rejections.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Keep handlers I/O-bound; move CPU work to workers or queues.</li><li>Stream large bodies with <code>pipeline</code>.</li><li>Use async fs and crypto APIs.</li><li>Watch event-loop delay in production.</li></ol>` }
  ],
  recap: [
    'Node runs your JavaScript on one thread with an event loop.',
    'I/O is non-blocking; CPU work blocks every request on that process.',
    'Order: synchronous code, process.nextTick, microtasks, then timers and I/O.',
    'EventEmitter and streams are the building blocks of http.',
    'Every Node framework wraps http.createServer((req, res) => …).'
  ],
  exercises: [
    {
      id: 'nb-emitter', title: 'Build an EventEmitter',
      instructions: '<p>Write a class <code>Emitter</code> with:</p><ul><li><code>on(event, fn)</code> and <code>once(event, fn)</code> (once runs at most one time), both returning <code>this</code>.</li><li><code>off(event, fn)</code> removing a listener (also one added with <code>once</code>).</li><li><code>emit(event, ...args)</code> calling listeners in the order they were added, returning <code>true</code> if there were listeners, else <code>false</code>. Removing a listener during an emit must not skip the next one.</li><li>Like Node: emitting <code>\'error\'</code> with no listener throws the error argument.</li><li><code>listenerCount(event)</code>.</li></ul>',
      starter: `class Emitter {
  constructor() { this.listeners = {}; }
  on(event, fn) { (this.listeners[event] = this.listeners[event] || []).push(fn); return this; }
  emit(event, ...args) { (this.listeners[event] || []).forEach(fn => fn(...args)); }
}`,
      solution: `class Emitter {
  constructor() { this.map = new Map(); }
  on(event, fn) { if (!this.map.has(event)) this.map.set(event, []); this.map.get(event).push({ fn, once: false }); return this; }
  once(event, fn) { this.on(event, fn); this.map.get(event)[this.map.get(event).length - 1].once = true; return this; }
  off(event, fn) { const list = this.map.get(event); if (list) { const i = list.findIndex(l => l.fn === fn); if (i >= 0) list.splice(i, 1); } return this; }
  emit(event, ...args) {
    const list = this.map.get(event);
    if (!list || !list.length) { if (event === 'error') throw args[0]; return false; }
    for (const l of [...list]) { if (l.once) this.off(event, l.fn); l.fn.apply(this, args); }
    return true;
  }
  listenerCount(event) { return (this.map.get(event) || []).length; }
}`,
      tests: `
        test('on + emit with args, order', () => { const e = new Emitter(), got = []; e.on('req', (a, b) => got.push('1' + a + b)).on('req', a => got.push('2' + a)); assertEqual(e.emit('req', 'x', 'y'), true); assertEqual(got, ['1xy', '2x']); });
        test('no listeners → false', () => assertEqual(new Emitter().emit('nothing'), false));
        test('once', () => { const e = new Emitter(); let n = 0; e.once('close', () => n++); e.emit('close'); e.emit('close'); assertEqual([n, e.listenerCount('close')], [1, 0]); });
        test('off', () => { const e = new Emitter(); let n = 0; const f = () => n++; e.on('d', f); e.off('d', f); e.emit('d'); assertEqual(n, 0); });
        test('off a once listener', () => { const e = new Emitter(); let n = 0; const f = () => n++; e.once('d', f); e.off('d', f); e.emit('d'); assertEqual(n, 0); });
        test('removing during emit skips nobody', () => { const e = new Emitter(), got = []; const a = () => { got.push('a'); e.off('x', a); }; e.on('x', a).on('x', () => got.push('b')); e.emit('x'); assertEqual(got, ['a', 'b']); });
        test('unhandled error throws', () => assertThrows(() => new Emitter().emit('error', new Error('socket hang up')), 'socket hang up'));
      `,
      hint: 'Store { fn, once } objects per event; iterate over a copy of the list while emitting.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'nb-block', title: 'One slow endpoint slows everything',
      instructions: '<p>Since <code>POST /avatars</code> started resizing images with a synchronous JavaScript library, <i>all</i> endpoints (even <code>/health</code>) take seconds under load. The server has 8 CPU cores and runs one Node process. Best fix?</p>',
      options: [
        { text: 'Move resizing off the event loop (worker_threads pool or a background job queue), and run more processes for the cores', why: 'The main thread is blocked by CPU work.' },
        { text: 'Add more RAM', why: 'Memory is not the bottleneck.' },
        { text: 'Switch from Express to Fastify', why: 'The framework is not the problem; the blocking code is.' },
        { text: 'Increase the request timeout', why: 'Users still wait.' }
      ],
      answer: 0,
      hint: 'How many JavaScript threads handle requests?'
    }
  ],
  quiz: [
    { q: 'What runs first after synchronous code finishes?', options: ['process.nextTick callbacks', 'setTimeout(…, 0)', 'setImmediate'], answer: 0, explain: 'Then promise microtasks, then timers.' },
    { q: 'Blocking the event loop means:', options: ['A long synchronous task stops every other request on that process', 'The database is locked', 'A route returns 404'], answer: 0, explain: 'One JavaScript thread.' },
    { q: 'stream.pipeline is preferred because it:', options: ['Handles backpressure and errors and cleans up streams', 'Makes files smaller', 'Runs in parallel threads'], answer: 0, explain: 'Constant memory.' },
    { q: 'Express is built on:', options: ["Node's http module", 'Python', 'The browser fetch API only'], answer: 0, explain: 'http.createServer under the hood.' },
    { q: 'Which part of Node runs file I/O and crypto in a thread pool?', options: ['libuv', 'V8', 'npm'], answer: 0, explain: 'V8 runs JS; libuv does the loop and pool.' }
  ],
  project: {
    id: 'nb-project', title: 'A CSV export that does not fall over',
    kind: 'decision',
    instructions: '<p>An endpoint exports up to 2 million orders as CSV. Today it loads everything into an array, builds one big string and sends it; the process runs out of memory and other requests stall. Redesign it.</p>',
    prompts: [{ label: 'New design.', rows: 5 }, { label: 'What to measure.', rows: 3 }],
    checklist: ['Stream rows from the database with a cursor.', 'Transform rows to CSV lines in a stream.', 'pipeline(dbStream, toCsv, res) with backpressure.', 'Or: background job writes a file to storage, email a link.', 'Measure memory, event-loop delay, duration.'],
    model: '<p>Use a database cursor (pg-query-stream, Prisma batching, or keyset pagination) as a readable stream, a Transform that turns each row into a CSV line, and <code>await pipeline(rows, toCsv, res)</code> with <code>Content-Disposition: attachment</code>. Memory stays flat, backpressure slows reading for slow clients, and the event loop stays free between chunks. For very large or frequent exports, enqueue a job that writes the CSV to object storage and returns a link. Watch process memory, event-loop delay (monitorEventLoopDelay) and export duration.</p>',
    hint: 'Never hold the whole thing in memory.'
  }
});

window.LESSONS.push({
  id: 'expressdepth',
  title: 'Express in depth: routers, params, responses, Express 5 and the ecosystem',
  summary: 'Everything you use in a real Express API: app vs Router, route chaining, params and query, res helpers and status codes, static files, settings, Express 5 changes (async errors, path syntax), testing with Supertest, and the middleware packages most projects add.',
  sections: [
    { heading: 'The problem', html: `<p>Express is the most used Node web framework, and most tutorials show only <code>app.get('/', …)</code>. Real projects need routers per feature, CRUD with correct status codes, input from params, query and body, static files, a test setup, and knowledge of what changed in Express 5 so older Stack Overflow answers don't mislead you.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b><code>express()</code></b> creates an app (itself a router plus settings and <code>listen</code>). <b><code>express.Router()</code></b> creates a mountable mini-app.</li><li><b>Routes</b>: <code>router.get/post/put/patch/delete(path, ...handlers)</code>; <code>router.route('/:id').get(a).patch(b).delete(c)</code> groups one path.</li><li><b>Input</b>: <code>req.params</code> (strings), <code>req.query</code> (strings or arrays), <code>req.body</code> (after a body parser), <code>req.get('header')</code>.</li><li><b>Output</b>: <code>res.status(code)</code>, <code>res.json(obj)</code>, <code>res.send(text)</code>, <code>res.sendStatus(204)</code>, <code>res.set(header, value)</code>, <code>res.location()</code>, <code>res.redirect()</code>, <code>res.sendFile()</code>, <code>res.locals</code> (data shared along one request).</li><li><b>Static files</b>: <code>app.use(express.static('public'))</code>.</li><li><b>Express 5</b> (stable since 2024): rejected promises from async handlers go to the error handler; path syntax is stricter (<code>/*splat</code> for wildcards, <code>{/:id}</code> for optional parts); <code>req.query</code> is read-only; some old methods were removed (<code>res.sendfile</code>, <code>app.del</code>).</li></ul><p>Build a CRUD API in the widget and watch every status code.</p>` },
    { heading: 'Under the hood', html: `<p>Express extends Node's <code>req</code> and <code>res</code> objects with helper methods (it changes their prototypes). The app's router walks its layer stack for each request (lesson 16.3). <code>res.json</code> sets <code>Content-Type</code>, calls <code>JSON.stringify</code> and <code>res.end</code>. Because Express adds so little, performance depends mostly on your middleware and handlers. Supertest wraps an app in a temporary server so tests can send real HTTP requests without choosing a port.</p>` },
    { heading: 'Worked example', html: `<pre><code>const notes = express.Router();
let db = [], nextId = 1;

notes.route('/')
  .get((req, res) =&gt; {
    const { q = '' } = req.query;
    res.json(db.filter(n =&gt; n.text.includes(q)));
  })
  .post((req, res) =&gt; {
    if (!req.body?.text) return res.status(400).json({ error: 'text is required' });
    const note = { id: nextId++, text: req.body.text };
    db.push(note);
    res.status(201).location(\`/api/notes/\${note.id}\`).json(note);
  });

notes.route('/:id')
  .get(load, (req, res) =&gt; res.json(res.locals.note))
  .patch(load, (req, res) =&gt; { Object.assign(res.locals.note, req.body); res.json(res.locals.note); })
  .delete(load, (req, res) =&gt; { db = db.filter(n =&gt; n !== res.locals.note); res.sendStatus(204); });

function load(req, res, next) {
  const note = db.find(n =&gt; n.id === Number(req.params.id));
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.locals.note = note;               // shared with the next handler
  next();
}

app.use(express.json());
app.use('/api/notes', notes);

// test (Vitest + Supertest)
const res = await request(app).post('/api/notes').send({ text: 'hi' });
expect(res.status).toBe(201);</code></pre>` },
    { heading: 'In real tools', html: `<p>Common add-ons: helmet (security headers), cors, express-rate-limit, compression, cookie-parser, express-session, multer (file uploads), morgan or pino-http (logs), Zod/express-validator (validation), Passport (auth strategies), swagger-ui-express (API docs), Supertest (tests). Generators: <code>npx express-generator</code> (old style); most teams start from a template instead.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Responding twice ("Cannot set headers after they are sent").</li><li>Following Express 4 answers in Express 5 (<code>'*'</code> wildcard syntax changed).</li><li>Using <code>res.send(404)</code> instead of <code>res.status(404).json(…)</code>.</li><li>Not returning after an early response.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One Router per feature; <code>router.route()</code> for shared paths.</li><li>Small loader middleware with <code>res.locals</code> for repeated lookups.</li><li><code>return res.…</code> for early exits.</li><li>Test through HTTP with Supertest or an inject helper.</li></ol>` }
  ],
  recap: [
    'express() is an app; express.Router() is a mountable mini-app.',
    'Input: params, query, body (after a parser), headers.',
    'Output helpers: status, json, send, sendStatus, set, location.',
    'res.locals shares data between handlers of one request.',
    'Express 5: async errors handled, stricter path syntax.'
  ],
  exercises: [
    {
      id: 'exd-crud', title: 'A complete CRUD router',
      instructions: '<p>Build <code>makeTasksRouter()</code> returning an Express Router with its own in-memory list (ids start at 1). Mount it at <code>/api/tasks</code> in <code>app</code> after <code>express.json()</code>.</p><ul><li><code>GET /</code>: all tasks; <code>?done=true</code> or <code>?done=false</code> filters.</li><li><code>POST /</code>: body <code>{ title }</code> (non-empty string, else 400 <code>{ error: \'title is required\' }</code>) → 201, <code>Location: /api/tasks/&lt;id&gt;</code>, body <code>{ id, title, done: false }</code>.</li><li><code>GET /:id</code>, <code>PATCH /:id</code> (merge only <code>title</code> and <code>done</code> from the body), <code>DELETE /:id</code> (→ 204): unknown id → 404 <code>{ error: \'Task not found\' }</code>. Use one loader middleware and <code>res.locals.task</code>.</li></ul>',
      starter: `const express = require('express');

function makeTasksRouter() {
  const router = express.Router();
  const tasks = [];
  router.get('/', (req, res) => res.json(tasks));
  return router;
}

const app = express();
app.use('/api/tasks', makeTasksRouter());`,
      solution: `const express = require('express');

function makeTasksRouter() {
  const router = express.Router();
  let tasks = [], nextId = 1;
  function load(req, res, next) {
    const task = tasks.find(t => t.id === Number(req.params.id));
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.locals.task = task;
    next();
  }
  router.route('/')
    .get((req, res) => {
      const { done } = req.query;
      res.json(done === undefined ? tasks : tasks.filter(t => String(t.done) === done));
    })
    .post((req, res) => {
      const title = req.body && req.body.title;
      if (typeof title !== 'string' || !title.trim()) return res.status(400).json({ error: 'title is required' });
      const task = { id: nextId++, title, done: false };
      tasks.push(task);
      res.status(201).set('Location', '/api/tasks/' + task.id).json(task);
    });
  router.route('/:id')
    .get(load, (req, res) => res.json(res.locals.task))
    .patch(load, (req, res) => {
      const { title, done } = req.body || {};
      if (title !== undefined) res.locals.task.title = title;
      if (done !== undefined) res.locals.task.done = done;
      res.json(res.locals.task);
    })
    .delete(load, (req, res) => { tasks = tasks.filter(t => t !== res.locals.task); res.sendStatus(204); });
  return router;
}

const app = express();
app.use(express.json());
app.use('/api/tasks', makeTasksRouter());`,
      tests: `
        test('create', async () => { const r = await inject(app, 'POST', '/api/tasks', { body: { title: 'Oil the table' } }); assertEqual([r.status, r.headers.location, r.body], [201, '/api/tasks/1', { id: 1, title: 'Oil the table', done: false }]); });
        test('400 without title', async () => assertEqual((await inject(app, 'POST', '/api/tasks', { body: { title: '  ' } })).body, { error: 'title is required' }));
        test('patch merges allowed fields only', async () => { await inject(app, 'POST', '/api/tasks', { body: { title: 'Sand chair' } }); const r = await inject(app, 'PATCH', '/api/tasks/2', { body: { done: true, id: 99 } }); assertEqual(r.body, { id: 2, title: 'Sand chair', done: true }); });
        test('filter', async () => assertEqual((await inject(app, 'GET', '/api/tasks?done=true')).body.map(t => t.id), [2]));
        test('get one / 404', async () => { assertEqual((await inject(app, 'GET', '/api/tasks/1')).body.title, 'Oil the table'); assertEqual((await inject(app, 'GET', '/api/tasks/9')).status, 404); });
        test('delete', async () => { const r = await inject(app, 'DELETE', '/api/tasks/1'); assertEqual(r.status, 204); assertEqual((await inject(app, 'GET', '/api/tasks')).body.map(t => t.id), [2]); });
        test('each router has its own data', async () => { const a2 = express(); a2.use(express.json()); a2.use('/t', makeTasksRouter()); assertEqual((await inject(a2, 'GET', '/t')).body, []); });
      `,
      hint: 'router.route("/") and router.route("/:id") with a load middleware before get, patch and delete.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'exd-headers', title: '"Cannot set headers after they are sent"',
      instructions: '<pre><code>router.post(\'/\', (req, res) =&gt; {\n  if (!req.body.email) res.status(400).json({ error: \'email required\' });\n  const user = users.create(req.body);\n  res.status(201).json(user);\n});</code></pre><p>Requests without an email crash with "Cannot set headers after they are sent to the client". Fix?</p>',
      options: [
        { text: 'return res.status(400).json(...) so the handler stops after the first response', why: 'Without return, the code continues and responds again.' },
        { text: 'Use res.send instead of res.json', why: 'Same problem.' },
        { text: 'Call next() after the 400', why: 'That would run more handlers.' },
        { text: 'Wrap everything in try/catch', why: 'Hides the bug.' }
      ],
      answer: 0,
      hint: 'What happens on the line after the 400?'
    }
  ],
  quiz: [
    { q: 'router.route(\'/:id\').get(a).patch(b) is:', options: ['A way to group handlers for one path', 'A new router', 'A redirect'], answer: 0, explain: 'Less repetition.' },
    { q: 'res.locals is for:', options: ['Data shared between handlers during one request', 'Data shared between all users', 'Environment variables'], answer: 0, explain: 'Per request.' },
    { q: 'DELETE succeeded with nothing to return. Typical status:', options: ['204 No Content', '200 with an empty array', '404'], answer: 0, explain: 'No body.' },
    { q: 'In Express 5, a rejected promise in an async handler:', options: ['Goes to the error handler automatically', 'Crashes the process', 'Is ignored'], answer: 0, explain: 'Express 4 needed next(err).' },
    { q: 'Supertest is used to:', options: ['Send HTTP requests to an app in tests', 'Load-test production', 'Format code'], answer: 0, explain: 'No port needed.' }
  ],
  project: {
    id: 'exd-project', title: 'Upgrade a service from Express 4 to 5',
    kind: 'decision',
    instructions: '<p>A service on Express 4 uses <code>app.get(\'*\', spa)</code>, an <code>asyncHandler</code> wrapper on 60 routes, <code>req.query</code> mutation in a sanitising middleware, and <code>res.send(200, body)</code> in a few places. Plan the upgrade.</p>',
    prompts: [{ label: 'Changes needed.', rows: 5 }, { label: 'How to roll it out safely.', rows: 3 }],
    checklist: ['Wildcard syntax: \'*\' → \'/*splat\' (or {*splat}).', 'asyncHandler wrappers can go (async errors handled).', 'req.query is a getter: write sanitised values elsewhere (res.locals).', 'res.send(status, body) removed → res.status().send().', 'Run tests, deploy behind a canary, watch error rates.'],
    model: '<p>Update the package and run the test suite. Fix removed signatures (<code>res.send(200, body)</code> → <code>res.status(200).send(body)</code>), path syntax (<code>\'*\'</code> → <code>\'/*splat\'</code>, optional params with <code>{/:id}</code>), and the sanitiser (store cleaned values in <code>res.locals.query</code> since <code>req.query</code> can\'t be reassigned). Remove the asyncHandler wrappers in a second PR. Ship to a canary instance first and compare 4xx/5xx rates before the full rollout.</p>',
    hint: 'Read the official migration guide; tests catch the rest.'
  }
});

window.LESSONS.push({
  id: 'fastifyhono',
  title: 'Fastify and Hono: schema-first speed and web-standard handlers',
  summary: 'Two modern alternatives to Express: Fastify with JSON-schema validation and serialisation, plugins, hooks and encapsulation; Hono with web-standard Request/Response handlers that run on Node, Bun, Deno and edge runtimes. When to choose which.',
  sections: [
    { heading: 'The problem', html: `<p>Express is simple but leaves validation, serialisation, typing and structure to you, and it was designed before async/await and before edge runtimes existed. Fastify and Hono keep Express's "small and unopinionated" feel while adding the things modern APIs need. You will meet both in new codebases.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<p><b>Fastify</b></p><ul><li>Handlers are <code>async (request, reply) =&gt; value</code>: return the data, Fastify sends it.</li><li>Each route can declare a <b>JSON schema</b> for params, query, body and response. Input is validated (400 with a clear message) and output is serialised quickly, dropping fields not in the response schema.</li><li><b>Plugins</b> (<code>fastify.register(plugin, { prefix: '/api' })</code>) group routes, hooks and decorations; they are <b>encapsulated</b>, so a hook added inside a plugin applies only there.</li><li><b>Hooks</b>: <code>onRequest</code>, <code>preHandler</code>, <code>onSend</code>, <code>onResponse</code>, <code>onError</code> replace most middleware.</li><li>Logging with pino built in; <code>fastify.inject()</code> for tests.</li></ul><p><b>Hono</b></p><ul><li>Handlers get a context <code>c</code>: <code>c.req.param('id')</code>, <code>c.req.query('q')</code>, <code>await c.req.json()</code>, and return <code>c.json(data, status)</code> or <code>c.text()</code>.</li><li>Built on web-standard <code>Request</code>/<code>Response</code>, so the same app runs on Cloudflare Workers, Deno, Bun, Vercel Edge and Node (with an adapter).</li><li>Middleware uses <code>await next()</code> (onion model); validators (Zod) and an RPC client give end-to-end types.</li></ul><p>Compare the three in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Fastify compiles each route's schemas into validation functions (Ajv) and a serialiser (fast-json-stringify) at startup, which is a large part of its speed. Its router is a radix tree (find-my-way). Encapsulation works by creating a child context per <code>register</code>; <code>fastify-plugin</code> opts out when you want a decorator (like <code>fastify.db</code>) to be visible everywhere. Hono's app is just an object with a <code>fetch(request)</code> method: the runtime calls it with a <code>Request</code> and expects a <code>Response</code>, which is why it is portable.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Fastify
import Fastify from 'fastify';
const app = Fastify({ logger: true });
app.post('/api/notes', {
  schema: {
    body: { type: 'object', required: ['text'], properties: { text: { type: 'string', minLength: 1 } } },
    response: { 201: { type: 'object', properties: { id: { type: 'integer' }, text: { type: 'string' } } } }
  }
}, async (request, reply) =&gt; {
  const note = await notes.create(request.body.text);
  reply.code(201);
  return note;                              // internal fields dropped by the response schema
});
// POST {} → 400 { "message": "body must have required property 'text'" }

// Hono
import { Hono } from 'hono';
const api = new Hono();
api.get('/notes/:id', async (c) =&gt; {
  const note = await notes.get(Number(c.req.param('id')));
  return note ? c.json(note) : c.json({ error: 'Not found' }, 404);
});
export default api;                         // Bun / Deno / Workers call api.fetch(request)</code></pre>` },
    { heading: 'In real tools', html: `<p>Fastify ecosystem: @fastify/cors, @fastify/helmet, @fastify/jwt, @fastify/swagger (OpenAPI from schemas), @fastify/type-provider-typebox or -zod for typed schemas. NestJS can run on Fastify. Hono: @hono/zod-validator, hono/jwt, hono/cors, Hono RPC client (<code>hc&lt;AppType&gt;</code>), adapters for Node (<code>@hono/node-server</code>). Others with similar ideas: Elysia (Bun), itty-router (Workers), Koa (the onion-model predecessor).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Using Express middleware directly in Fastify (needs @fastify/express or a native plugin).</li><li>Wondering why a decorator is undefined: plugin encapsulation (use fastify-plugin).</li><li>Using Node-only APIs (<code>fs</code>, <code>Buffer</code> heavy code) in a Hono app meant for the edge.</li><li>Forgetting a response schema, losing Fastify's field filtering.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Fastify: schemas on every route; plugins per feature.</li><li>Hono: validate with zod-validator; keep handlers runtime-agnostic.</li><li>Choose Express for the biggest ecosystem and team familiarity, Fastify for throughput and schemas, Hono for edge/multi-runtime.</li></ol>` }
  ],
  recap: [
    'Fastify: async handlers return values; JSON schemas validate input and shape output.',
    'Fastify plugins are encapsulated; hooks replace most middleware.',
    'Hono: web-standard Request/Response, runs on edge runtimes, Bun, Deno and Node.',
    'Hono middleware awaits next() (onion model).',
    'Choose by team, ecosystem, performance and where it must run.'
  ],
  exercises: [
    {
      id: 'fh-schema', title: 'Schema validation like Fastify',
      instructions: '<p>Write <code>validate(schema, data)</code> for a small subset of JSON Schema and return <code>null</code> if valid, otherwise the <b>first</b> error message, formatted like Fastify\'s (Ajv\'s):</p><ul><li><code>type</code> mismatch: <code>\'body must be object\'</code>, or for a property <code>\'body/quantity must be integer\'</code>. Types: <code>object</code>, <code>string</code>, <code>integer</code> (whole number), <code>number</code>, <code>boolean</code>, <code>array</code>.</li><li><code>required</code> (on objects, checked before properties): <code>"body must have required property \'text\'"</code>.</li><li><code>minLength</code> on strings: <code>\'body/text must NOT have fewer than 1 characters\'</code>.</li><li><code>minimum</code> on numbers: <code>\'body/quantity must be &gt;= 1\'</code>.</li><li><code>additionalProperties: false</code>: <code>\'body must NOT have additional properties\'</code> (checked after required, before properties).</li></ul><p>Properties are checked in the order of <code>schema.properties</code>; nested objects use paths like <code>body/address/city</code>.</p>',
      starter: `function validate(schema, data, path = 'body') {
  if (schema.type === 'object' && typeof data !== 'object') return path + ' must be object';
  return null;
}`,
      solution: `function validate(schema, data, path = 'body') {
  const t = schema.type;
  const ok = t === undefined ? true
    : t === 'object' ? data !== null && typeof data === 'object' && !Array.isArray(data)
    : t === 'array' ? Array.isArray(data)
    : t === 'integer' ? Number.isInteger(data)
    : t === 'number' ? typeof data === 'number' && !Number.isNaN(data)
    : typeof data === t;
  if (!ok) return path + ' must be ' + t;
  if (t === 'object') {
    for (const key of schema.required || []) if (!(key in data)) return path + " must have required property '" + key + "'";
    const props = schema.properties || {};
    if (schema.additionalProperties === false && Object.keys(data).some(k => !(k in props))) return path + ' must NOT have additional properties';
    for (const key of Object.keys(props)) {
      if (key in data) { const e = validate(props[key], data[key], path + '/' + key); if (e) return e; }
    }
  }
  if (typeof data === 'string' && schema.minLength !== undefined && data.length < schema.minLength) return path + ' must NOT have fewer than ' + schema.minLength + ' characters';
  if (typeof data === 'number' && schema.minimum !== undefined && data < schema.minimum) return path + ' must be >= ' + schema.minimum;
  return null;
}`,
      tests: `
        const S = { type: 'object', required: ['text', 'quantity'], additionalProperties: false, properties: { text: { type: 'string', minLength: 1 }, quantity: { type: 'integer', minimum: 1 }, address: { type: 'object', required: ['city'], properties: { city: { type: 'string' } } } } };
        test('valid', () => assertEqual(validate(S, { text: 'hi', quantity: 2 }), null));
        test('not an object', () => assertEqual(validate(S, 'hi'), 'body must be object'));
        test('array is not object', () => assertEqual(validate(S, []), 'body must be object'));
        test('required', () => assertEqual(validate(S, { quantity: 1 }), "body must have required property 'text'"));
        test('additional', () => assertEqual(validate(S, { text: 'a', quantity: 1, admin: true }), 'body must NOT have additional properties'));
        test('minLength', () => assertEqual(validate(S, { text: '', quantity: 1 }), 'body/text must NOT have fewer than 1 characters'));
        test('integer', () => assertEqual(validate(S, { text: 'a', quantity: 1.5 }), 'body/quantity must be integer'));
        test('minimum', () => assertEqual(validate(S, { text: 'a', quantity: 0 }), 'body/quantity must be >= 1'));
        test('nested path', () => assertEqual(validate(S, { text: 'a', quantity: 1, address: {} }), "body/address must have required property 'city'"));
        test('nested type', () => assertEqual(validate(S, { text: 'a', quantity: 1, address: { city: 5 } }), 'body/address/city must be string'));
      `,
      hint: 'Check type first, then for objects: required, additionalProperties, then recurse into properties with a longer path; then minLength/minimum.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'fh-pick', title: 'Express, Fastify or Hono?',
      instructions: '<p>Pick the best fit for each project.</p>',
      buckets: ['Express', 'Fastify', 'Hono'],
      items: [
        { text: 'An API on Cloudflare Workers with a tiny bundle', bucket: 'Hono', why: 'Web-standard, edge-first.' },
        { text: 'A high-throughput JSON API with strict request and response schemas and generated OpenAPI docs', bucket: 'Fastify', why: 'Schemas + speed + @fastify/swagger.' },
        { text: 'A team maintaining a large app that relies on many Passport strategies and Express middleware', bucket: 'Express', why: 'Biggest middleware ecosystem.' },
        { text: 'One codebase that must run on Bun locally and Deno Deploy in production', bucket: 'Hono', why: 'Runtime-agnostic.' },
        { text: 'A microservice where pino logging and fastify.inject() tests are wanted out of the box', bucket: 'Fastify', why: 'Built in.' }
      ],
      hint: 'Where does it run, what does it need built in, what does the team already use?'
    }
  ],
  quiz: [
    { q: 'In Fastify, a route\'s response schema:', options: ['Speeds up serialisation and drops fields not listed', 'Validates the request body', 'Sets the status code'], answer: 0, explain: 'fast-json-stringify.' },
    { q: 'A hook registered inside a Fastify plugin applies:', options: ['Only to routes in that plugin (encapsulation)', 'To every route', 'Only to GET routes'], answer: 0, explain: 'Use fastify-plugin to share.' },
    { q: 'Why does Hono run on Workers, Deno, Bun and Node?', options: ['It is built on web-standard Request and Response', 'It compiles to WebAssembly', 'It bundles Node'], answer: 0, explain: 'app.fetch(request).' },
    { q: 'In Hono, the route handler returns:', options: ['A Response, often via c.json()', 'Nothing; it calls res.send', 'A string only'], answer: 0, explain: 'Web standard.' },
    { q: 'Invalid body against a Fastify schema returns:', options: ['400 with a message naming the problem', '500', '200 with errors'], answer: 0, explain: 'Validation before the handler.' }
  ],
  project: {
    id: 'fh-project', title: 'Choose a framework for a new service',
    kind: 'decision',
    instructions: '<p>Your team (Express experience) starts a "pricing" service: 25 endpoints, heavy traffic (3k req/s), strict API contracts shared with three client teams, deployed in containers. A colleague suggests Hono "because it is fastest". Recommend a framework and explain.</p>',
    prompts: [{ label: 'Recommendation.', rows: 4 }, { label: 'Why not the others.', rows: 4 }],
    checklist: ['Fastify fits: schemas → validation + OpenAPI for client teams, throughput, pino.', 'Express knowledge transfers (similar concepts).', 'Hono shines at the edge; containers don\'t need that; ecosystem smaller for this case.', 'Express: fine but you add validation/docs yourself.', 'Benchmark the real workload; DB usually dominates.'],
    model: '<p>Fastify: route schemas give validation and generated OpenAPI docs (the contract for three client teams), response schemas prevent leaking fields, it handles 3k req/s easily, logging and inject testing are built in, and the concepts (routes, hooks ≈ middleware, plugins ≈ routers) are familiar to Express developers. Express would work but needs Zod + manual OpenAPI. Hono is excellent for edge and multi-runtime apps; in containers its portability buys little, and raw framework speed rarely matters next to database time. Prototype two endpoints and load-test before committing.</p>',
    hint: 'Contracts and team skills over micro-benchmarks.'
  }
});

window.LESSONS.push({
  id: 'nestjs',
  title: 'NestJS: modules, controllers, providers and the request pipeline',
  summary: 'The structured, Angular-inspired Node framework: modules group features, controllers with decorators handle routes, providers (services) are injected by a DI container, and guards, pipes, interceptors and exception filters form the request pipeline. Runs on Express or Fastify.',
  sections: [
    { heading: 'The problem', html: `<p>In a large Express codebase every team invents its own structure: where services live, how dependencies are wired, how validation and auth are applied. NestJS gives all of that a fixed shape, borrowed from Angular (Chapter 11) and Spring: the same layers from Chapter 16, enforced by the framework and generated by its CLI.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Modules</b> (<code>@Module({ imports, controllers, providers, exports })</code>) group a feature; <code>AppModule</code> imports them all.</li><li><b>Controllers</b> (<code>@Controller('orders')</code>) with method decorators <code>@Get(':id')</code>, <code>@Post()</code> and parameter decorators <code>@Param('id')</code>, <code>@Body()</code>, <code>@Query()</code>. Return a value or a promise; Nest serialises it.</li><li><b>Providers</b> (<code>@Injectable()</code> services, repositories) are created by the <b>DI container</b> and injected through constructors: <code>constructor(private readonly orders: OrdersService) {}</code>. Default scope: singleton.</li><li><b>The request pipeline</b>: middleware → <b>guards</b> (can this user do it? <code>CanActivate</code>) → <b>interceptors</b> (before) → <b>pipes</b> (validate/transform params, e.g. <code>ValidationPipe</code> with class-validator DTOs, <code>ParseIntPipe</code>) → handler → interceptors (after, e.g. map or log) → <b>exception filters</b> (turn exceptions into responses; <code>NotFoundException</code> → 404).</li><li>The CLI: <code>nest new</code>, <code>nest g resource orders</code> scaffolds a module, controller, service, DTOs and tests.</li></ul><p>Step through the pipeline in the workflow; the widget shows which part handles what.</p>` },
    { heading: 'Under the hood', html: `<p>Decorators attach metadata to classes (TypeScript <code>emitDecoratorMetadata</code> records constructor parameter types). At startup Nest scans modules, builds a dependency graph, instantiates providers in order, and registers each controller method as a route in the underlying HTTP adapter (Express by default, or Fastify with <code>@nestjs/platform-fastify</code>). Circular dependencies are reported at startup (<code>forwardRef</code> exists but usually signals a design issue). Testing uses <code>Test.createTestingModule</code> to override providers with fakes.</p>` },
    { heading: 'Worked example', html: `<pre><code>// orders/dto/create-order.dto.ts
export class CreateOrderDto {
  @IsString() productId: string;
  @IsInt() @Min(1) quantity: number;
}

// orders/orders.service.ts
@Injectable()
export class OrdersService {
  constructor(private readonly repo: OrdersRepository) {}
  async get(id: number) {
    const order = await this.repo.findById(id);
    if (!order) throw new NotFoundException('Order not found');   // → 404 by the built-in filter
    return order;
  }
}

// orders/orders.controller.ts
@Controller('orders')
@UseGuards(AuthGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Get(':id') get(@Param('id', ParseIntPipe) id: number) { return this.orders.get(id); }
  @Post() create(@Body() dto: CreateOrderDto, @User() user: UserDto) { return this.orders.create(user.id, dto); }
}

// orders/orders.module.ts
@Module({ controllers: [OrdersController], providers: [OrdersService, OrdersRepository], exports: [OrdersService] })
export class OrdersModule {}

// main.ts
const app = await NestFactory.create(AppModule);
app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? 3000);</code></pre>` },
    { heading: 'In real tools', html: `<p>@nestjs/config (config + validation), @nestjs/typeorm, Prisma or MikroORM (data), @nestjs/passport + @nestjs/jwt (auth), @nestjs/swagger (OpenAPI from decorators), @nestjs/graphql, @nestjs/microservices (TCP, Redis, Kafka, gRPC transports), @nestjs/schedule, @nestjs/bullmq (jobs), @nestjs/terminus (health checks). Testing with Jest or Vitest and Supertest.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Forgetting to list a provider in its module, or to export it for another module ("Nest can't resolve dependencies of …").</li><li>Business logic in controllers (same rule as Chapter 16).</li><li>Using <code>@Res()</code> and then also returning a value (Nest stops handling the response).</li><li>Circular module imports.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One module per feature; export only what others need.</li><li>Global ValidationPipe with whitelist.</li><li>Guards for auth, interceptors for cross-cutting transforms, filters for error shapes.</li><li>Test services with <code>createTestingModule</code> and fakes.</li></ol>` }
  ],
  recap: [
    'Modules group features; controllers route; providers hold logic and are injected.',
    'Decorators provide routes, params, validation and metadata.',
    'Pipeline: middleware → guards → interceptors → pipes → handler → interceptors → filters.',
    'Built-in HttpExceptions map to status codes.',
    'Runs on Express or Fastify underneath.'
  ],
  exercises: [
    {
      id: 'nj-di', title: 'A tiny dependency-injection container',
      instructions: '<p>NestJS reads constructor dependencies from metadata. Here, each class lists them in a static <code>inject</code> array. Write <code>createContainer()</code> returning <code>{ register(Class, { scope }?), resolve(Class) }</code>:</p><ul><li><code>resolve</code> creates the class, first resolving every class in <code>Class.inject</code> (default <code>[]</code>) and passing them to the constructor in order.</li><li>Default scope <code>\'singleton\'</code>: one shared instance per container. <code>{ scope: \'transient\' }</code>: a new instance on every resolve.</li><li>Resolving an unregistered class throws <code>"Nest can\'t resolve dependency: &lt;Name&gt;"</code> (the class\'s <code>name</code>).</li><li>A dependency cycle throws <code>\'Circular dependency: A -&gt; B -&gt; A\'</code> (names along the path).</li></ul>',
      starter: `function createContainer() {
  const regs = new Map();
  return {
    register(Cls, opts = {}) { regs.set(Cls, opts); },
    resolve(Cls) { return new Cls(); }
  };
}`,
      solution: `function createContainer() {
  const regs = new Map(), singletons = new Map();
  function build(Cls, path) {
    if (!regs.has(Cls)) throw new Error("Nest can't resolve dependency: " + Cls.name);
    if (path.includes(Cls)) throw new Error('Circular dependency: ' + [...path, Cls].slice(path.indexOf(Cls)).map(c => c.name).join(' -> '));
    const opts = regs.get(Cls);
    if (opts.scope !== 'transient' && singletons.has(Cls)) return singletons.get(Cls);
    const deps = (Cls.inject || []).map(D => build(D, [...path, Cls]));
    const instance = new Cls(...deps);
    if (opts.scope !== 'transient') singletons.set(Cls, instance);
    return instance;
  }
  return {
    register(Cls, opts = {}) { regs.set(Cls, opts); return this; },
    resolve(Cls) { return build(Cls, []); }
  };
}`,
      tests: `
        class Db { constructor() { this.id = Math.random(); } }
        class OrdersRepo { static inject = [Db]; constructor(db) { this.db = db; } }
        class Clock {}
        class OrdersService { static inject = [OrdersRepo, Clock]; constructor(repo, clock) { this.repo = repo; this.clock = clock; } }
        test('resolves a graph', () => { const c = createContainer(); [Db, OrdersRepo, Clock, OrdersService].forEach(x => c.register(x)); const s = c.resolve(OrdersService); assert(s.repo instanceof OrdersRepo && s.repo.db instanceof Db && s.clock instanceof Clock, 'deps injected'); });
        test('singletons are shared', () => { const c = createContainer(); [Db, OrdersRepo].forEach(x => c.register(x)); assert(c.resolve(OrdersRepo).db === c.resolve(Db), 'same Db'); assert(c.resolve(OrdersRepo) === c.resolve(OrdersRepo), 'same repo'); });
        test('transient', () => { const c = createContainer(); c.register(Db, { scope: 'transient' }); assert(c.resolve(Db) !== c.resolve(Db), 'new each time'); });
        test('missing provider', () => { const c = createContainer(); c.register(OrdersRepo); assertThrows(() => c.resolve(OrdersRepo), "Nest can't resolve dependency: Db"); });
        test('cycle', () => { class A { static inject = []; } class B { static inject = [A]; } A.inject = [B]; const c = createContainer(); c.register(A); c.register(B); assertThrows(() => c.resolve(A), 'Circular dependency: A -> B -> A'); });
      `,
      hint: 'Resolve recursively, passing the path of classes being built; check the path for cycles and a Map for singletons.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'nj-where', title: 'Which Nest building block?',
      instructions: '<p>Choose the NestJS feature for each job.</p>',
      buckets: ['Guard', 'Pipe', 'Interceptor', 'Exception filter', 'Provider (service)'],
      items: [
        { text: 'Allow only admins to call DELETE /users/:id', bucket: 'Guard', why: 'CanActivate decides access.' },
        { text: 'Turn ":id" into a number or reject with 400', bucket: 'Pipe', why: 'ParseIntPipe.' },
        { text: 'Wrap every response as { data, meta } and log the duration', bucket: 'Interceptor', why: 'Before/after the handler.' },
        { text: 'Turn a Prisma "record not found" error into a 404 problem-details body', bucket: 'Exception filter', why: 'Error → response.' },
        { text: 'Calculate shipping costs', bucket: 'Provider (service)', why: 'Business logic.' },
        { text: 'Validate a CreateUserDto with class-validator', bucket: 'Pipe', why: 'ValidationPipe.' }
      ],
      hint: 'Access → guard; input → pipe; around the handler → interceptor; errors → filter.'
    }
  ],
  quiz: [
    { q: '"Nest can\'t resolve dependencies of OrdersController (?)" usually means:', options: ['A provider is not registered in (or exported to) the module', 'The route path is wrong', 'The database is down'], answer: 0, explain: 'Check providers/imports/exports.' },
    { q: 'Guards run:', options: ['Before interceptors and pipes, deciding whether the request may continue', 'After the response is sent', 'Only on errors'], answer: 0, explain: 'Access control.' },
    { q: 'throw new NotFoundException() in a service results in:', options: ['A 404 response via the built-in exception filter', 'A 500', 'A crashed process'], answer: 0, explain: 'HttpException subclasses.' },
    { q: 'NestJS handles HTTP using:', options: ['Express (default) or Fastify underneath', 'Its own C++ server', 'The browser'], answer: 0, explain: 'Platform adapters.' },
    { q: 'nest g resource orders creates:', options: ['A module, controller, service, DTOs and tests', 'A database table', 'A React component'], answer: 0, explain: 'Scaffolding.' }
  ],
  project: {
    id: 'nj-project', title: 'Move an Express app to NestJS?',
    kind: 'decision',
    instructions: '<p>A 40-endpoint Express API built by 2 people is now maintained by 12 developers in 3 teams. Code style varies by file, auth checks are inconsistent, and new hires struggle. Should you move to NestJS? If yes, how; if no, what instead?</p>',
    prompts: [{ label: 'Decision and reasons.', rows: 4 }, { label: 'Plan.', rows: 5 }],
    checklist: ['Problem is structure and consistency, not performance.', 'NestJS gives enforced modules, DI, guards, pipes.', 'Incremental: Nest on Express adapter can mount the old router.', 'Alternative: conventions + lint rules + shared middleware in Express.', 'Migrate module by module with tests.'],
    model: '<p>Yes, if the team accepts decorators and TypeScript: the pain is inconsistency, which Nest\'s enforced modules, DI, guards (uniform auth) and ValidationPipe address. Plan: create the Nest app on the Express adapter, mount the legacy Express router as a fallback, then move one feature at a time into a Nest module (controller, service, repository, DTOs, tests), deleting old routes as they move. Global guard and pipe from day one. Alternative if the team resists: keep Express but add a feature-folder layout, a shared auth middleware, Zod validation and dependency-cruiser rules.</p>',
    hint: 'Structure problem, incremental migration.'
  }
});

window.LESSONS.push({
  id: 'authlibs',
  title: 'Authentication and authorisation libraries: sessions, JWTs, OAuth and roles',
  summary: 'How backends know who is calling and what they may do: password hashing, cookie sessions vs bearer tokens (JWT), OAuth 2 / OpenID Connect sign-in, auth middleware and guards, role and permission checks, and the libraries that implement them (Passport, Auth.js, Better Auth, Lucia patterns, Clerk, Auth0).',
  sections: [
    { heading: 'The problem', html: `<p>Authentication (who are you?) and authorisation (may you do this?) are where home-made code most often goes wrong: plain-text or fast-hashed passwords, tokens that never expire, JWTs accepted without checking the signature, admin routes protected only in the frontend. Libraries exist so you don't write the dangerous parts yourself, but you still need to understand them to wire them correctly.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Passwords</b>: never stored, only hashed with a slow, salted algorithm (argon2id, bcrypt, scrypt).</li><li><b>Sessions</b>: after login the server stores a session (in Redis or the DB) and sends a random id in an <code>HttpOnly; Secure; SameSite</code> cookie. Easy to revoke. Needs CSRF protection for cookie-based forms.</li><li><b>Tokens (JWT)</b>: the server signs a token containing claims (<code>sub</code>, <code>exp</code>, <code>roles</code>); clients send <code>Authorization: Bearer …</code>. Any server with the key can verify it without a lookup. Hard to revoke, so keep access tokens short (5–15 min) and use refresh tokens.</li><li><b>OAuth 2 / OpenID Connect</b>: "Sign in with Google/GitHub/Microsoft". The authorization-code flow (with PKCE) redirects the user to the provider and back with a code the server exchanges for tokens. An ID token says who the user is.</li><li><b>Auth middleware / guards</b> turn a cookie or token into <code>req.user</code>, or reject with 401.</li><li><b>Authorisation</b>: role checks (<code>admin</code>), permission checks (<code>orders:refund</code>) and ownership checks (this order belongs to this user) in guards or services; reject with 403.</li></ul><p>The workflow follows a login and a protected request; the widget decodes a JWT.</p>` },
    { heading: 'Under the hood', html: `<p>A JWT is three base64url parts: header (<code>{"alg":"HS256"}</code>), payload (claims) and signature = HMAC or RSA/ECDSA over the first two. It is <b>signed, not encrypted</b>: anyone can read the payload. Verification must check the signature with the expected algorithm (never accept <code>alg: none</code>), <code>exp</code>, and usually <code>iss</code> and <code>aud</code>. Session ids are just long random values; the data stays on the server. 401 means "not authenticated"; 403 means "authenticated but not allowed".</p>` },
    { heading: 'Worked example', html: `<pre><code>import argon2 from 'argon2';
import { jwtVerify, SignJWT } from 'jose';
const key = new TextEncoder().encode(process.env.JWT_SECRET);

app.post('/auth/login', async (req, res) =&gt; {
  const user = await users.findByEmail(req.body.email);
  if (!user || !(await argon2.verify(user.passwordHash, req.body.password)))
    return res.status(401).json({ error: 'Invalid email or password' });       // same message for both
  const token = await new SignJWT({ roles: user.roles }).setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id)).setIssuedAt().setExpirationTime('15m').sign(key);
  res.json({ accessToken: token });
});

async function requireAuth(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer /, '');
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    req.user = { id: Number(payload.sub), roles: payload.roles };
    next();
  } catch { res.status(401).json({ error: 'Unauthorized' }); }
}
const requireRole = (role) =&gt; (req, res, next) =&gt;
  req.user.roles.includes(role) ? next() : res.status(403).json({ error: 'Forbidden' });

app.post('/api/orders/:id/refund', requireAuth, requireRole('support'), refundOrder);</code></pre>` },
    { heading: 'In real tools', html: `<p>Node: Passport (strategies: local, JWT, OAuth providers), jose / jsonwebtoken (JWT), express-session + connect-redis, @fastify/jwt, @nestjs/passport, Auth.js (NextAuth), Better Auth, Lucia-style session guides, hosted identity (Auth0, Clerk, WorkOS, Cognito, Firebase Auth, Supabase Auth, Keycloak self-hosted). Python: Django auth, django-allauth, FastAPI security utilities + Authlib. Java: Spring Security. .NET: ASP.NET Core Identity. Authorisation libraries: CASL, Casbin, Oso, OpenFGA.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Hashing passwords with SHA-256 or MD5.</li><li>Storing JWTs in localStorage on sites with XSS risk; long-lived access tokens.</li><li><code>jwt.decode</code> instead of verify.</li><li>Checking roles only in the UI.</li><li>Forgetting ownership checks (user A can read user B's order by changing the id).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use a maintained library or provider; never invent crypto.</li><li>argon2id or bcrypt for passwords; rate-limit login.</li><li>Cookie sessions for first-party web apps; short-lived tokens for APIs and mobile.</li><li>Check authorisation on the server for every action, including ownership.</li></ol>` }
  ],
  recap: [
    'Authentication = who; authorisation = what they may do.',
    'Hash passwords slowly with salt (argon2id, bcrypt).',
    'Sessions: server-side state + cookie; JWT: signed claims, short-lived.',
    'OAuth 2 / OIDC for "sign in with …"; use the code flow with PKCE.',
    '401 = not authenticated; 403 = not allowed.'
  ],
  exercises: [
    {
      id: 'au-guards', title: 'Auth and role guards',
      instructions: '<p>A <code>verify(token)</code> function is given: it returns the claims object or throws (bad signature or expired). Build Express middleware and routes:</p><ul><li><code>requireAuth</code>: read <code>Authorization: Bearer &lt;token&gt;</code>; missing or <code>verify</code> throws → 401 <code>{ error: \'Unauthorized\' }</code>; else <code>req.user = { id: claims.sub, roles: claims.roles || [] }</code>.</li><li><code>requireRole(role)</code>: 403 <code>{ error: \'Forbidden\' }</code> if <code>req.user.roles</code> lacks it.</li><li><code>GET /api/orders/:id</code> (auth): order from <code>ORDERS</code>; 404 <code>{ error: \'Not found\' }</code> if missing; <b>ownership</b>: if <code>order.userId !== req.user.id</code> and the user is not <code>\'support\'</code> → 404 too (don\'t reveal it exists); else the order.</li><li><code>POST /api/orders/:id/refund</code> (auth + role <code>\'support\'</code>) → <code>{ refunded: id }</code> (number).</li></ul>',
      starter: `const express = require('express');
const ORDERS = [{ id: 1, userId: 'u-ana', total: 48 }, { id: 2, userId: 'u-ben', total: 96 }];
const TOKENS = { 'tok-ana': { sub: 'u-ana' }, 'tok-sue': { sub: 'u-sue', roles: ['support'] }, 'tok-old': 'expired' };
function verify(token) { const c = TOKENS[token]; if (!c || c === 'expired') throw new Error('invalid token'); return c; }

const app = express();
function requireAuth(req, res, next) { next(); }
function requireRole(role) { return (req, res, next) => next(); }
app.get('/api/orders/:id', (req, res) => res.json(ORDERS.find(o => o.id === Number(req.params.id))));
app.post('/api/orders/:id/refund', (req, res) => res.json({ refunded: Number(req.params.id) }));`,
      solution: `const express = require('express');
const ORDERS = [{ id: 1, userId: 'u-ana', total: 48 }, { id: 2, userId: 'u-ben', total: 96 }];
const TOKENS = { 'tok-ana': { sub: 'u-ana' }, 'tok-sue': { sub: 'u-sue', roles: ['support'] }, 'tok-old': 'expired' };
function verify(token) { const c = TOKENS[token]; if (!c || c === 'expired') throw new Error('invalid token'); return c; }

const app = express();
function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  let claims;
  try { claims = verify(header.slice(7)); } catch (e) { return res.status(401).json({ error: 'Unauthorized' }); }
  req.user = { id: claims.sub, roles: claims.roles || [] };
  next();
}
function requireRole(role) {
  return (req, res, next) => req.user.roles.includes(role) ? next() : res.status(403).json({ error: 'Forbidden' });
}
app.get('/api/orders/:id', requireAuth, (req, res) => {
  const order = ORDERS.find(o => o.id === Number(req.params.id));
  if (!order || (order.userId !== req.user.id && !req.user.roles.includes('support'))) return res.status(404).json({ error: 'Not found' });
  res.json(order);
});
app.post('/api/orders/:id/refund', requireAuth, requireRole('support'), (req, res) => res.json({ refunded: Number(req.params.id) }));`,
      tests: `
        const as = t => ({ headers: { authorization: 'Bearer ' + t } });
        test('no token 401', async () => assertEqual((await inject(app, 'GET', '/api/orders/1')).status, 401));
        test('expired 401', async () => assertEqual((await inject(app, 'GET', '/api/orders/1', as('tok-old'))).body, { error: 'Unauthorized' }));
        test('own order', async () => assertEqual((await inject(app, 'GET', '/api/orders/1', as('tok-ana'))).body, { id: 1, userId: 'u-ana', total: 48 }));
        test("someone else's order looks missing", async () => { const r = await inject(app, 'GET', '/api/orders/2', as('tok-ana')); assertEqual([r.status, r.body], [404, { error: 'Not found' }]); });
        test('support sees any order', async () => assertEqual((await inject(app, 'GET', '/api/orders/2', as('tok-sue'))).body.id, 2));
        test('refund needs support role', async () => { const r = await inject(app, 'POST', '/api/orders/1/refund', as('tok-ana')); assertEqual([r.status, r.body], [403, { error: 'Forbidden' }]); });
        test('support refunds', async () => assertEqual((await inject(app, 'POST', '/api/orders/2/refund', as('tok-sue'))).body, { refunded: 2 }));
      `,
      hint: 'requireAuth sets req.user or returns 401; requireRole checks roles; the GET handler also checks ownership.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'au-store', title: 'Sessions or JWTs?',
      instructions: '<p>A company builds a server-rendered web shop (one domain) and needs "log out everywhere" when a password changes. Which approach fits best?</p>',
      options: [
        { text: 'Server-side sessions in Redis with an HttpOnly, Secure, SameSite cookie', why: 'First-party web app, instant revocation.' },
        { text: 'Long-lived JWTs (30 days) in localStorage', why: 'Readable by XSS and hard to revoke.' },
        { text: 'Basic auth on every request', why: 'Sends the password every time.' },
        { text: 'No auth, use hidden URLs', why: 'Not security.' }
      ],
      answer: 0,
      hint: 'Which one can you delete on the server to log someone out?'
    }
  ],
  quiz: [
    { q: 'Which is suitable for hashing passwords?', options: ['argon2id or bcrypt', 'SHA-256', 'Base64'], answer: 0, explain: 'Slow, salted, memory-hard.' },
    { q: 'A JWT payload is:', options: ['Readable by anyone; protected against changes by the signature', 'Encrypted', 'Stored on the server'], answer: 0, explain: 'Signed, not encrypted.' },
    { q: 'An authenticated user calls an admin-only endpoint. The status is:', options: ['403 Forbidden', '401 Unauthorized', '404'], answer: 0, explain: '401 is for missing/invalid credentials.' },
    { q: '"Sign in with Google" in a server app should use:', options: ['OpenID Connect authorization-code flow with PKCE', 'Asking for the Google password', 'The implicit flow in a URL fragment'], answer: 0, explain: 'Current best practice.' },
    { q: 'Ownership checks prevent:', options: ['User A reading user B\'s data by changing an id', 'Slow queries', 'CORS errors'], answer: 0, explain: 'Broken object-level authorisation.' }
  ],
  project: {
    id: 'au-project', title: 'Auth for a web app and a mobile app',
    kind: 'decision',
    instructions: '<p>A product has a React web app (same domain as the API), iOS and Android apps, and partner companies calling the API from their servers. Design authentication for all three, including sign-in with Google and Apple, and authorisation for staff roles.</p>',
    prompts: [{ label: 'Per client type.', rows: 6 }, { label: 'Authorisation and revocation.', rows: 4 }],
    checklist: ['Web: session cookie (HttpOnly, SameSite) + CSRF protection.', 'Mobile: OIDC code + PKCE, short access token + refresh token in Keychain/Keystore.', 'Partners: client credentials or API keys with scopes, per-partner rate limits.', 'Google/Apple via a provider or library (Auth.js, Better Auth, Auth0, Clerk).', 'Roles/permissions checked server-side; refresh token revocation on password change.'],
    model: '<p>Use one identity layer (a hosted provider or a library like Better Auth) supporting Google and Apple via OIDC. Web: after OIDC login create a server session, cookie HttpOnly/Secure/SameSite=Lax, CSRF tokens for mutations. Mobile: authorization-code + PKCE through the system browser; 10-minute access JWTs and rotating refresh tokens stored in Keychain/Keystore. Partners: OAuth client-credentials with scopes (<code>orders:read</code>) or hashed API keys, rate-limited per partner. Authorisation: roles and permissions in the token or looked up per request, enforced by guards plus ownership checks in services. On password change or staff off-boarding, delete sessions and revoke refresh tokens.</p>',
    hint: 'Different clients, one identity system.'
  }
});

window.LESSONS.push({
  id: 'bundeno',
  title: 'Bun, Deno and edge runtimes: the same backend, other engines',
  summary: 'Alternatives to Node: Bun (fast all-in-one runtime, bundler, test runner and package manager), Deno (secure by default, TypeScript first, web standards), and edge runtimes (Cloudflare Workers, Vercel Edge). All converge on the web-standard fetch(Request) → Response handler.',
  sections: [
    { heading: 'The problem', html: `<p>"Should we use Bun?" "Why does this library not work on Cloudflare Workers?" New runtimes promise faster startup, built-in TypeScript and simpler tooling, but each has different compatibility with Node APIs and npm packages. Knowing what they share (web standards) and how they differ helps you pick, and helps you write code that runs everywhere.</p>${BACKEND_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Bun</b>: a JavaScript runtime (JavaScriptCore engine) with a built-in package manager (<code>bun install</code>), bundler, test runner (<code>bun test</code>) and TypeScript support. Aims for Node compatibility: most Express and npm code runs. Server: <code>Bun.serve({ fetch(req) { … } })</code>.</li><li><b>Deno</b>: V8-based, TypeScript out of the box, <b>permissions</b> (<code>--allow-net</code>, <code>--allow-read</code>), web-standard APIs, built-in formatter, linter and test runner. npm packages via <code>npm:</code> specifiers and Node compatibility. Server: <code>Deno.serve(req =&gt; new Response('hi'))</code>.</li><li><b>Edge runtimes</b> (Cloudflare Workers, Vercel Edge Functions, Deno Deploy, Netlify Edge): run small handlers close to users in V8 isolates. Fast cold starts, but limited APIs (no raw TCP or <code>fs</code> in many), CPU-time limits, and data access through HTTP or special bindings.</li><li><b>The common shape</b>: <code>fetch(request: Request): Response | Promise&lt;Response&gt;</code>. Hono, itty-router, Elysia and the Next.js/Remix route handlers all build on it.</li></ul><p>Write a portable handler in the exercise using the browser's own <code>Request</code> and <code>Response</code>; compare runtimes in the widget.</p>` },
    { heading: 'Under the hood', html: `<p><code>Request</code>, <code>Response</code>, <code>Headers</code>, <code>URL</code>, <code>fetch</code>, <code>ReadableStream</code>, <code>crypto.subtle</code> and <code>TextEncoder</code> are the same classes your browser has. Node also has them now (since Node 18), so code written against them runs in Node too. Node-specific code (<code>require('fs')</code>, <code>Buffer</code>, <code>process.env</code> on Workers, native addons) is what breaks portability. Edge isolates start in milliseconds because they reuse one process with many isolated V8 contexts instead of starting a new process per function.</p>` },
    { heading: 'Worked example', html: `<pre><code>// One handler, four runtimes
const handler = {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/hello') {
      const name = url.searchParams.get('name') ?? 'world';
      return Response.json({ message: \`Hello, \${name}\` });
    }
    return new Response('Not found', { status: 404 });
  }
};

export default handler;                         // Cloudflare Workers, Bun (bun run), Deno (deno serve)
// Bun.serve({ port: 3000, fetch: handler.fetch });
// Deno.serve({ port: 3000 }, handler.fetch);
// Node: import { serve } from '@hono/node-server'; serve({ fetch: handler.fetch, port: 3000 });

$ bun install        # fast installs, bun.lock
$ bun test           # Jest-like runner
$ deno run --allow-net server.ts
$ npx wrangler dev   # Workers locally</code></pre>` },
    { heading: 'In real tools', html: `<p>Bun: <code>bun create</code>, <code>bun build</code>, Elysia framework, Hono. Deno: Fresh framework, Deno Deploy, JSR package registry. Edge: Cloudflare Workers with KV, D1, R2, Durable Objects bindings, Vercel Edge Middleware, Netlify Edge. Portable frameworks: Hono, Nitro (Nuxt's server, deploys to many targets), SvelteKit and Astro adapters.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Assuming every npm package works on the edge (database drivers with TCP, <code>fs</code>, native modules often don't).</li><li>Switching production to a new runtime without testing your full dependency tree.</li><li>Long CPU work in edge functions (time limits).</li><li>Reading <code>process.env</code> on Workers (use bindings/env parameter).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Write handlers against web standards (Request, Response, URL, fetch).</li><li>Use Bun for fast tooling even if production stays on Node.</li><li>Use edge for light, latency-sensitive work (redirects, auth checks, personalisation); keep heavy logic near the database.</li><li>Pin and test runtime versions in CI.</li></ol>` }
  ],
  recap: [
    'Bun: fast all-in-one runtime and toolchain, high Node compatibility.',
    'Deno: TypeScript-first, permissions, web standards, npm: imports.',
    'Edge runtimes: isolates near users, fast starts, limited APIs.',
    'Shared shape: fetch(Request) → Response.',
    'Web-standard code is portable; Node-only APIs are the usual blocker.'
  ],
  exercises: [
    {
      id: 'bd-fetch', title: 'A portable fetch handler',
      instructions: '<p>Write <code>handler</code> with an async <code>fetch(request)</code> method using only web-standard APIs (<code>URL</code>, <code>Request</code>, <code>Response</code>, <code>Headers</code>). Routes:</p><ul><li><code>GET /hello?name=Ana</code> → JSON <code>{ message: \'Hello, Ana\' }</code> (default name <code>world</code>).</li><li><code>POST /echo</code> with a JSON body → status 201, JSON <code>{ received: body }</code>. Invalid JSON → 400 JSON <code>{ error: \'Invalid JSON\' }</code>.</li><li><code>OPTIONS</code> on any path → 204 with header <code>Access-Control-Allow-Origin: *</code> and <code>Access-Control-Allow-Methods: GET, POST</code>.</li><li>Every other request → 404 text <code>Not found</code>.</li><li>All responses carry <code>X-Runtime: portable</code>.</li></ul>',
      starter: `const handler = {
  async fetch(request) {
    return new Response('Hello');
  }
};`,
      solution: `const handler = {
  async fetch(request) {
    const res = await route(request);
    res.headers.set('X-Runtime', 'portable');
    return res;
  }
};

async function route(request) {
  const url = new URL(request.url);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST' } });
  if (request.method === 'GET' && url.pathname === '/hello') return Response.json({ message: 'Hello, ' + (url.searchParams.get('name') || 'world') });
  if (request.method === 'POST' && url.pathname === '/echo') {
    let body;
    try { body = await request.json(); } catch (e) { return Response.json({ error: 'Invalid JSON' }, { status: 400 }); }
    return Response.json({ received: body }, { status: 201 });
  }
  return new Response('Not found', { status: 404 });
}`,
      tests: `
        const call = (path, init) => handler.fetch(new Request('https://api.example.com' + path, init));
        test('hello default', async () => { const r = await call('/hello'); assertEqual([r.status, await r.json()], [200, { message: 'Hello, world' }]); });
        test('hello name', async () => assertEqual(await (await call('/hello?name=Ana')).json(), { message: 'Hello, Ana' }));
        test('echo', async () => { const r = await call('/echo', { method: 'POST', body: JSON.stringify({ a: 1 }), headers: { 'content-type': 'application/json' } }); assertEqual([r.status, await r.json()], [201, { received: { a: 1 } }]); });
        test('bad json', async () => { const r = await call('/echo', { method: 'POST', body: '{nope' }); assertEqual([r.status, await r.json()], [400, { error: 'Invalid JSON' }]); });
        test('options / CORS', async () => { const r = await call('/anything', { method: 'OPTIONS' }); assertEqual([r.status, r.headers.get('access-control-allow-origin'), r.headers.get('access-control-allow-methods')], [204, '*', 'GET, POST']); });
        test('404', async () => { const r = await call('/nope'); assertEqual([r.status, await r.text()], [404, 'Not found']); });
        test('runtime header everywhere', async () => { assertEqual((await call('/hello')).headers.get('x-runtime'), 'portable'); assertEqual((await call('/nope')).headers.get('x-runtime'), 'portable'); });
      `,
      hint: 'new URL(request.url) for path and query; Response.json(data, { status }); await request.json() inside try/catch.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'bd-edge', title: 'It works locally, fails on the edge',
      instructions: '<p>An API using Hono runs fine with Node locally. Deployed to Cloudflare Workers it fails with "No such module node:net" when querying PostgreSQL with the <code>pg</code> driver. What is going on?</p>',
      options: [
        { text: 'The pg driver needs raw TCP sockets from Node; use an HTTP/edge-compatible driver or connection proxy (e.g. Hyperdrive, Neon serverless driver)', why: 'Edge runtimes lack many Node APIs.' },
        { text: 'Hono does not support PostgreSQL', why: 'Hono doesn\'t do databases; the driver is the issue.' },
        { text: 'Workers need Python', why: 'They run JavaScript.' },
        { text: 'The route path is wrong', why: 'The error is a missing module.' }
      ],
      answer: 0,
      hint: 'Which API does the driver rely on?'
    }
  ],
  quiz: [
    { q: 'The handler shape shared by Bun, Deno, Workers and Hono is:', options: ['fetch(Request) → Response', '(req, res, next)', 'def view(request)'], answer: 0, explain: 'Web standards.' },
    { q: 'Deno blocks network access unless you:', options: ['Run with --allow-net', 'Use HTTPS', 'Install a package'], answer: 0, explain: 'Secure by default.' },
    { q: 'A common reason npm packages fail on edge runtimes:', options: ['They use Node-only APIs like fs, net or native addons', 'They are written in TypeScript', 'They are too small'], answer: 0, explain: 'Limited APIs.' },
    { q: 'Bun includes:', options: ['A runtime, package manager, bundler and test runner', 'Only a bundler', 'A database'], answer: 0, explain: 'All-in-one.' },
    { q: 'Edge functions are a good fit for:', options: ['Light, latency-sensitive work like redirects and auth checks', 'Hour-long batch jobs', 'Heavy image processing'], answer: 0, explain: 'CPU and API limits.' }
  ],
  project: {
    id: 'bd-project', title: 'Should we adopt Bun?',
    kind: 'decision',
    instructions: '<p>Your team runs 6 Node 22 services (Express and NestJS) in containers. A developer proposes moving to Bun for speed. Write an evaluation plan and a recommendation for where Bun is worth adopting now.</p>',
    prompts: [{ label: 'Evaluation plan.', rows: 5 }, { label: 'Recommendation.', rows: 3 }],
    checklist: ['Measure where time goes today (DB/network vs CPU).', 'Run each service\'s test suite under Bun; check native deps, APM agents, decorators metadata.', 'Benchmark realistic workloads.', 'Low-risk wins first: bun install / bun test in dev and CI.', 'Production switch per service only with evidence and rollback.'],
    model: '<p>First profile: if requests spend 90% waiting on Postgres, a faster runtime changes little. Plan: run each service\'s tests and a staging load test under Bun; check native modules (bcrypt, sharp), APM/OpenTelemetry agents, NestJS decorator metadata, and graceful-shutdown behaviour. Recommendation now: use <code>bun install</code> and possibly <code>bun test</code> to speed up CI and local work; keep Node in production, and only move a service where tests pass and benchmarks show a real gain, with a quick rollback path.</p>',
    hint: 'Tooling first, production later, with data.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Why does a synchronous 2-second loop in one Express route slow down every other route?', options: ['Node runs JavaScript on one thread with an event loop', 'Express locks the database', 'Routes share one CPU core in the browser'], answer: 0, explain: 'Move CPU work to workers or queues.' },
  { q: 'In Fastify, a JSON schema on a route:', options: ['Validates input and speeds up and filters the response', 'Creates a database table', 'Is only documentation'], answer: 0, explain: 'Ajv + fast-json-stringify.' },
  { q: 'In NestJS, which building block decides whether a user may access a route?', options: ['A guard', 'A pipe', 'An interceptor'], answer: 0, explain: 'CanActivate.' },
  { q: 'An authenticated user without the admin role calls an admin endpoint. The correct status is:', options: ['403 Forbidden', '401 Unauthorized', '500'], answer: 0, explain: '401 means not authenticated.' },
  { q: 'Hono apps run on Bun, Deno, Cloudflare Workers and Node because they use:', options: ['Web-standard Request and Response objects', 'Node-only APIs', 'A Python bridge'], answer: 0, explain: 'fetch(Request) → Response.' }
);

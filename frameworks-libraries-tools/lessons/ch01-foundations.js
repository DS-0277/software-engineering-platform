// Frameworks, Libraries & Tools · Chapter 1 · What frameworks, libraries and tools are
window.LESSONS.push({
  id: 'libvsfw',
  title: 'Library vs framework vs tool',
  summary: 'The difference that matters: you call a library, a framework calls you, and a tool works on your code from the outside. Inversion of control, and why it changes how you design.',
  sections: [
    { heading: 'The problem', html: `<p>A new developer joins a team and hears in one morning: "we use React, lodash, Express, Vite, ESLint and Jest". Six names, and they are not the same kind of thing. Some are pieces of code you borrow, some are skeletons you fill in, and some never run in production at all. Mixing them up leads to real mistakes: fighting a framework instead of following it, shipping a build tool to production, or rewriting a whole app to swap a library that should have been easy to replace.</p>` },
    { heading: 'How it works', html: `<p>The clearest test is <b>who is in charge of the flow</b>:</p><ul><li><b>Library</b>: a collection of functions or classes. <em>Your</em> code decides when to call them. <code>_.chunk(items, 3)</code>, <code>dayjs().add(1, 'day')</code>, <code>requests.get(url)</code>. You stay in control.</li><li><b>Framework</b>: a skeleton with holes for your code. <em>The framework</em> decides when your code runs. Express calls your route handler when a request arrives; React calls your component when state changes; Django calls your view. This is <b>inversion of control</b>, often summed up as the Hollywood principle: "don't call us, we'll call you".</li><li><b>Tool</b>: a program that works <em>on</em> your code from the outside: it builds, checks, tests, formats or ships it. Vite, ESLint, Prettier, Jest, Git, npm. Most tools never run inside your app in production.</li></ul><p>The 3D lab below shows the same three ideas as arrows between your code and other people's code. Watch which way each call goes.</p>` },
    { heading: 'Under the hood', html: `<p>Inversion of control is usually built from three mechanisms:</p><ol><li><b>Registration</b>: you hand the framework a function or class (<code>app.get('/x', handler)</code>, <code>@Controller()</code>, <code>urlpatterns = [...]</code>). The framework stores it in a table.</li><li><b>An event loop or lifecycle</b>: the framework owns the main loop (an HTTP server, the browser's render cycle, a mobile app's lifecycle) and looks up your code when something happens.</li><li><b>Conventions</b>: file names and folders that the framework scans for you, such as Next.js's <code>app/</code> folder or Rails's <code>app/controllers</code>. Convention over configuration means less wiring, but more rules to learn.</li></ol><p>The line is not always sharp. React calls itself a library, yet it calls your components, so it behaves like a framework for rendering. Next.js is clearly a framework built on top of React. Many "tools" ship a small library too (Jest's <code>expect</code>). What matters is knowing who drives the flow in each part of your app.</p>` },
    { heading: 'Worked example', html: `<p>One small web shop, sorted:</p><table><tr><th>Name</th><th>Kind</th><th>Why</th></tr><tr><td>Express</td><td>Framework</td><td>It owns the server loop and calls your handlers.</td></tr><tr><td>lodash</td><td>Library</td><td>Your code calls <code>_.groupBy</code> when it wants.</td></tr><tr><td>React</td><td>Library that acts like a framework for the UI</td><td>It decides when to re-render your components.</td></tr><tr><td>Vite</td><td>Tool</td><td>Builds and serves the code during development; not in the shipped app.</td></tr><tr><td>Jest</td><td>Tool (with an assertion library)</td><td>Runs your tests from outside.</td></tr></table><p>Consequence: replacing lodash with native array methods is an afternoon. Replacing Express with Fastify touches every route. Replacing React touches every screen.</p>` },
    { heading: 'In real tools', html: `<p>Libraries: lodash, date-fns, axios, NumPy, Requests, Guava. Frameworks: Express, NestJS, Django, FastAPI, Spring Boot, Rails, Angular, Next.js, SwiftUI, Jetpack Compose, Flutter. Tools: Git, npm, pip, Vite, webpack, ESLint, Prettier, Jest, pytest, Docker, VS Code. SDKs (software development kits) bundle libraries plus tools for one platform, such as the Android SDK or the AWS SDK.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><b>Fighting the framework</b>: calling its internals directly or working around its lifecycle instead of registering code where it expects.</li><li><b>Framework code everywhere</b>: business rules written inside controllers or components, so they cannot be reused or tested without the framework.</li><li><b>Treating tools as runtime dependencies</b>: shipping a test runner or bundler to production.</li><li><b>Choosing by popularity alone</b> without asking how much of your app the choice will control.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Know which pieces of your stack are frameworks: they are the expensive choices.</li><li>Keep business logic in plain functions and classes that the framework calls, not inside framework-specific code.</li><li>Wrap libraries you may want to replace behind a small module of your own.</li><li>Follow the framework's conventions; read its "lifecycle" or "request lifecycle" page first.</li><li>Keep tools out of your production bundle (Chapter 4 shows how).</li></ol>` }
  ],
  recap: [
    'You call a library; a framework calls you (inversion of control).',
    'Tools work on your code from outside: build, check, test, format, ship.',
    'Frameworks rely on registration, a lifecycle and conventions.',
    'Frameworks are the expensive choices: they shape the whole app.',
    'Keep your business logic in plain code the framework calls.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'libvsfw-sort', title: 'Library, framework or tool?',
      instructions: '<p>Sort each item by who drives the flow.</p>',
      buckets: ['Library', 'Framework', 'Tool'],
      items: [
        { text: 'date-fns: you call format(date, "yyyy-MM-dd")', bucket: 'Library', why: 'Your code calls it when needed.' },
        { text: 'Django: calls your view function when a URL matches', bucket: 'Framework', why: 'It owns the request cycle.' },
        { text: 'ESLint: reads your files and reports problems', bucket: 'Tool', why: 'It works on your code from outside.' },
        { text: 'Spring Boot: starts the server and injects your beans', bucket: 'Framework', why: 'It creates and calls your classes.' },
        { text: 'Requests: requests.get(url) in your script', bucket: 'Library', why: 'You decide when to call it.' },
        { text: 'Vite: bundles and serves your code in development', bucket: 'Tool', why: 'A build tool, not part of the shipped app.' }
      ],
      hint: 'Ask: who decides when the code runs?'
    },
    {
      id: 'libvsfw-code', title: 'Write a tiny framework',
      instructions: '<p>Inversion of control in 10 lines. Write <code>createEventApp()</code> returning an object with <code>on(name, handler)</code> to register handlers and <code>emit(name, data)</code> that calls every handler registered for that name, in order, and returns an array of their return values. Unknown names return <code>[]</code>.</p>',
      starter: `function createEventApp() {
  // keep a table of handlers, one list per event name
}

const app = createEventApp();
app.on('order', (o) => 'saved ' + o.id);
app.on('order', (o) => 'emailed ' + o.id);
console.log(app.emit('order', { id: 7 }));`,
      solution: `function createEventApp() {
  const table = {};
  return {
    on(name, handler) {
      (table[name] = table[name] || []).push(handler);
    },
    emit(name, data) {
      return (table[name] || []).map((h) => h(data));
    }
  };
}

const app = createEventApp();
app.on('order', (o) => 'saved ' + o.id);
app.on('order', (o) => 'emailed ' + o.id);
console.log(app.emit('order', { id: 7 }));`,
      tests: `
        test('calls handlers in order', () => { const a = createEventApp(); a.on('x', () => 1); a.on('x', () => 2); assertEqual(a.emit('x'), [1, 2]); });
        test('passes the data', () => { const a = createEventApp(); a.on('hi', (n) => 'hi ' + n); assertEqual(a.emit('hi', 'Dara'), ['hi Dara']); });
        test('unknown event', () => { const a = createEventApp(); assertEqual(a.emit('nope'), []); });
        test('separate events', () => { const a = createEventApp(); a.on('a', () => 'A'); a.on('b', () => 'B'); assertEqual(a.emit('b'), ['B']); });
      `,
      hint: 'Store an object whose keys are event names and values are arrays of functions. emit maps over the array.'
    }
  ],
  quiz: [
    { q: 'What is inversion of control?', options: ['Your code calls the library', 'The framework calls your code when something happens', 'A way to reverse arrays'], answer: 1, explain: 'The framework owns the flow and calls your registered code.' },
    { q: 'Which is a tool rather than a library or framework?', options: ['Prettier', 'lodash', 'Angular'], answer: 0, explain: 'Prettier works on your files from outside.' },
    { q: 'Why is swapping a framework usually harder than swapping a library?', options: ['Frameworks are slower', 'Your code is shaped around the framework\'s lifecycle and conventions', 'Libraries have no versions'], answer: 1, explain: 'Every handler, component or view depends on it.' },
    { q: 'Registering app.get("/x", handler) is an example of:', options: ['Calling a library', 'Registration with a framework', 'Running a tool'], answer: 1, explain: 'You hand the framework a function to call later.' },
    { q: '"Convention over configuration" means:', options: ['No configuration is ever allowed', 'The framework finds your code by agreed names and folders', 'You must write XML'], answer: 1, explain: 'Less wiring, more rules to learn.' },
    { q: 'Where should business rules live?', options: ['Inside framework controllers only', 'In plain functions or classes the framework calls', 'In the build tool config'], answer: 1, explain: 'Then they are reusable and testable without the framework.' }
  ],
  project: {
    id: 'libvsfw-project', title: 'Map your stack', kind: 'decision',
    instructions: '<p>Pick an app you know (or imagine a food-delivery app with a web front end, an API and a mobile app). List eight pieces of its stack. For each, say library, framework or tool, and how hard it would be to replace.</p>',
    prompts: [{ label: 'The eight pieces, their kind and why.', rows: 6 }, { label: 'Which choice is the most expensive to change, and how would you protect against it?', rows: 4 }],
    checklist: ['Names at least one framework, library and tool.', 'Uses "who calls whom" to justify each kind.', 'Identifies frameworks as the costly choices.', 'Suggests keeping business logic outside framework code.', 'Mentions wrapping replaceable libraries.'],
    model: '<p>Web: Next.js (framework, very hard to replace), React (library acting as framework for UI, very hard), TanStack Query (library, medium), date-fns (library, easy). API: NestJS (framework, hard), Prisma (library, medium: queries everywhere unless behind repositories). Tools: Vite, ESLint, Jest (tools, easy to swap, nothing ships). Most expensive: the UI framework. Protection: keep pricing and delivery rules in plain TypeScript modules used by both web and API, and access the database only through repository classes so the ORM can change.</p>',
    hint: 'Who drives the flow, and how much code depends on it?'
  }
});

window.LESSONS.push({
  id: 'ecosystem',
  title: 'APIs, SDKs and the ecosystem map',
  summary: 'What an API really is (a contract, not just a web address), how SDKs wrap APIs, and how registries, runtimes and package managers fit together into an ecosystem.',
  sections: [
    { heading: 'The problem', html: `<p>"Just call the Stripe API." Does that mean sending raw HTTP requests, installing <code>stripe</code> from npm, or copying code from the docs? And what is the difference between the API, the SDK, the library and the package? Developers use these words loosely, and that makes docs, job posts and code reviews harder to follow.</p>` },
    { heading: 'How it works', html: `<ul><li><b>API (application programming interface)</b>: a contract for how one piece of software talks to another. It can be a set of functions (<code>Array.prototype.map</code> is part of JavaScript's API), a set of classes, or HTTP endpoints (a <b>web API</b>, such as <code>POST /v1/payment_intents</code>).</li><li><b>SDK (software development kit)</b>: code, and often tools, that make an API easier to use from one language: typed functions, retries, authentication, pagination. <code>stripe.paymentIntents.create({...})</code> sends the same HTTP request for you.</li><li><b>Package</b>: a versioned, downloadable bundle of code with a name, published to a <b>registry</b>: npm for JavaScript, PyPI for Python, Maven Central for Java, crates.io for Rust, CocoaPods and Swift Package Manager for Apple platforms.</li><li><b>Package manager</b>: the tool that downloads packages and their dependencies (npm, pip, Gradle, Cargo).</li><li><b>Runtime</b>: what executes the code (a browser, Node.js, the Python interpreter, the JVM, Android ART).</li></ul><p>Together these form an <b>ecosystem</b>. Step through the workflow below to see a payment travel from your code, through an SDK, to a web API and back.</p>` },
    { heading: 'Under the hood', html: `<p>An SDK for a web API is usually a thin layer: it builds the URL, adds an <code>Authorization</code> header with your key, serialises your object to JSON, sends the request with an HTTP client, retries on network errors with backoff, and turns the JSON response into typed objects or raises typed errors. Many SDKs are <b>generated</b> from an OpenAPI description of the API (Chapter 19), which is why SDKs in many languages look alike.</p><p>Ecosystems differ in culture as much as in tooling. npm favours many small packages; Python and Java favour larger standard libraries and fewer, bigger packages. That affects how many dependencies a typical project has (Chapter 4).</p>` },
    { heading: 'Worked example', html: `<p>Charging a card without and with an SDK:</p><pre><code>// raw web API
await fetch('https://api.stripe.com/v1/payment_intents', {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/x-www-form-urlencoded' },
  body: 'amount=2000&currency=usd'
});

// with the SDK (a package from npm)
const stripe = require('stripe')(key);
await stripe.paymentIntents.create({ amount: 2000, currency: 'usd' });</code></pre><p>Same API, same request on the wire. The SDK adds types, retries, idempotency keys and readable errors.</p>` },
    { heading: 'In real tools', html: `<p>Registries: npmjs.com, pypi.org, Maven Central, NuGet, crates.io, pub.dev (Dart and Flutter), Packagist (PHP), RubyGems. Official SDKs: AWS SDK, Google Cloud client libraries, Stripe, Twilio, Firebase. Platform SDKs: Android SDK (with Android Studio), iOS SDK (with Xcode), .NET SDK.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><b>Calling the API "the SDK"</b> and assuming the SDK covers every endpoint (some lag behind).</li><li><b>Unofficial SDKs</b> from strangers for payment or auth APIs.</li><li><b>Ignoring the API version</b>: web APIs change; pin the version the SDK sends.</li><li><b>Leaking API keys</b> by using a server SDK in browser code.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Prefer the official SDK for complex APIs; fall back to plain HTTP for tiny ones.</li><li>Read the API's reference, not only the SDK's README.</li><li>Keep secret keys on the server.</li><li>Pin API and SDK versions and read their changelogs before upgrading.</li></ol>` }
  ],
  recap: ['An API is a contract: functions, classes or HTTP endpoints.', 'An SDK wraps an API for one language and adds retries, auth and types.', 'Packages live in registries and are fetched by package managers.', 'A runtime executes the code.', 'Ecosystems differ in size and culture.'],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'eco-match', title: 'Name the part',
      instructions: '<p>Sort each example into the right part of the ecosystem.</p>',
      buckets: ['Registry', 'Package manager', 'Web API', 'SDK', 'Runtime'],
      items: [
        { text: 'pypi.org', bucket: 'Registry', why: 'Where Python packages are published.' },
        { text: 'pip install requests', bucket: 'Package manager', why: 'pip downloads and installs packages.' },
        { text: 'POST /v1/payment_intents', bucket: 'Web API', why: 'An HTTP endpoint is part of a web API.' },
        { text: 'stripe.paymentIntents.create()', bucket: 'SDK', why: 'A language-friendly wrapper over the API.' },
        { text: 'Node.js', bucket: 'Runtime', why: 'It executes JavaScript outside the browser.' }
      ],
      hint: 'Where code lives, what fetches it, what runs it.'
    },
    {
      id: 'eco-code', title: 'A tiny SDK',
      instructions: '<p>Write <code>makeClient(baseUrl, key)</code> returning <code>{ request(method, path, body) }</code>. <code>request</code> does not send anything; it returns the request an SDK would send: <code>{ method, url, headers, body }</code> where <code>url</code> is the base URL plus path, headers contain <code>Authorization: "Bearer " + key</code> and <code>Content-Type: "application/json"</code> when there is a body, and <code>body</code> is the JSON text (or <code>null</code>).</p>',
      starter: `function makeClient(baseUrl, key) {
}

const c = makeClient('https://api.shop.test/v1', 'sk_123');
console.log(c.request('POST', '/orders', { sku: 'mug', qty: 2 }));`,
      solution: `function makeClient(baseUrl, key) {
  return {
    request(method, path, body) {
      const headers = { Authorization: 'Bearer ' + key };
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      return { method, url: baseUrl + path, headers, body: body === undefined ? null : JSON.stringify(body) };
    }
  };
}

const c = makeClient('https://api.shop.test/v1', 'sk_123');
console.log(c.request('POST', '/orders', { sku: 'mug', qty: 2 }));`,
      tests: `
        test('url and auth', () => { const r = makeClient('https://x.test', 'k').request('GET', '/a'); assertEqual(r.url, 'https://x.test/a'); assertEqual(r.headers.Authorization, 'Bearer k'); });
        test('no body', () => { const r = makeClient('https://x.test', 'k').request('GET', '/a'); assertEqual(r.body, null); assertEqual(r.headers['Content-Type'], undefined); });
        test('json body', () => { const r = makeClient('https://x.test', 'k').request('POST', '/o', { a: 1 }); assertEqual(r.body, '{"a":1}'); assertEqual(r.headers['Content-Type'], 'application/json'); });
        test('method kept', () => assertEqual(makeClient('u', 'k').request('DELETE', '/1').method, 'DELETE'));
      `,
      hint: 'Build the headers object first; add Content-Type only when body is not undefined.'
    }
  ],
  quiz: [
    { q: 'An API is best described as:', options: ['A website', 'A contract for how software talks to other software', 'A database'], answer: 1, explain: 'Functions, classes or HTTP endpoints.' },
    { q: 'What does an SDK usually add on top of a web API?', options: ['A new server', 'Typed functions, auth, retries and errors for one language', 'A different protocol'], answer: 1, explain: 'It sends the same requests more conveniently.' },
    { q: 'npm, PyPI and Maven Central are:', options: ['Runtimes', 'Registries', 'Frameworks'], answer: 1, explain: 'Where packages are published.' },
    { q: 'Which is a runtime?', options: ['The JVM', 'Gradle', 'OpenAPI'], answer: 0, explain: 'It executes Java and Kotlin bytecode.' },
    { q: 'Why keep server SDKs out of browser code?', options: ['They are too big', 'They need secret keys that users could read', 'Browsers cannot run JavaScript'], answer: 1, explain: 'Anything in the browser is public.' },
    { q: 'Many SDKs look alike across languages because:', options: ['They are generated from one API description', 'Copying is required by law', 'Languages are the same'], answer: 0, explain: 'OpenAPI generators.' }
  ],
  project: {
    id: 'eco-project', title: 'Choose: SDK or plain HTTP', kind: 'decision',
    instructions: '<p>Your Python service must send SMS through Twilio and read weather from a small public API with two endpoints. Decide, for each, whether to use an SDK or plain HTTP, and how you will keep keys safe and versions stable.</p>',
    prompts: [{ label: 'Twilio: SDK or HTTP, and why.', rows: 3 }, { label: 'Weather API: SDK or HTTP, and why.', rows: 3 }, { label: 'Keys and versions.', rows: 3 }],
    checklist: ['Official SDK for the complex, critical API.', 'Plain HTTP client for the tiny API.', 'Keys in environment variables or a secret store, server-side only.', 'Pinned SDK version and API version.', 'A wrapper module so the choice can change.'],
    model: '<p>Twilio: the official twilio package (retries, auth, typed errors, maintained by the vendor). Weather: httpx with a 20-line wrapper; an SDK adds a dependency for two calls. Keys come from environment variables loaded from the deployment\'s secret store, never committed. Pin twilio in the lockfile and read its changelog before upgrades; send the weather API\'s version header explicitly. Both sit behind small modules (sms.py, weather.py) so callers never import the vendor directly.</p>',
    hint: 'Weigh complexity and risk against an extra dependency.'
  }
});

window.LESSONS.push({
  id: 'opensource',
  title: 'Open source: licences, maintainers and funding',
  summary: 'Most of the code in your app was written by strangers. What open-source licences allow and require (MIT, Apache 2.0, GPL, AGPL), who maintains packages, and what that means for risk.',
  sections: [
    { heading: 'The problem', html: `<p>A start-up builds its product on 900 npm packages. A customer's legal team asks for a list of licences, and one deep dependency turns out to be AGPL, which can require publishing the source of a networked service. Another critical package has one unpaid maintainer who has not answered issues in a year. Licences and maintenance are engineering risks, not just legal paperwork.</p>` },
    { heading: 'How it works', html: `<p>Open-source licences fall into two families:</p><ul><li><b>Permissive</b> (MIT, BSD, Apache 2.0, ISC): use, change and ship the code, even in closed products. You must keep the copyright notice and licence text. Apache 2.0 also grants a patent licence and asks you to note changes.</li><li><b>Copyleft</b>: if you distribute software that includes the code, you must release your version under the same licence. <b>LGPL</b> (weak copyleft) applies to the library itself, so linking from closed code is usually fine. <b>GPL</b> applies to the whole combined program when you distribute it. <b>AGPL</b> goes further: offering the software over a network counts too.</li></ul><p>No licence at all means <b>all rights reserved</b>: you may read the code but not legally reuse it. The widget below lets you check which licences fit a product.</p>` },
    { heading: 'Under the hood', html: `<p>Packages declare their licence in metadata: the <code>license</code> field of <code>package.json</code>, <code>license</code> in <code>pyproject.toml</code>, using standard <b>SPDX</b> identifiers such as <code>MIT</code> or <code>Apache-2.0</code>. Tools read these fields across your whole dependency tree to produce a <b>software bill of materials (SBOM)</b> and flag licences your company does not allow.</p><p>Maintenance matters as much as licence. Look at: recent releases, open versus closed issues, number of maintainers (the <b>bus factor</b>), security policy, and funding (GitHub Sponsors, Open Collective, foundations such as the OpenJS Foundation, Apache Software Foundation, Python Software Foundation, CNCF).</p>` },
    { heading: 'Worked example', html: `<p>A closed-source SaaS web app checks three candidates:</p><ul><li><code>chart-lib</code> (MIT): fine; include the notice in your third-party licences page.</li><li><code>pdf-engine</code> (AGPL-3.0): offering the app over the web would oblige you to publish your source. Buy the commercial licence the authors offer, or choose another library.</li><li><code>date-util</code> (no licence file): ask the author to add one, or avoid it.</li></ul>` },
    { heading: 'In real tools', html: `<p>License checkers: <code>license-checker</code> and <code>licensee</code> for npm, <code>pip-licenses</code> for Python, GitHub's dependency graph, FOSSA, Snyk, OWASP Dependency-Track. SBOM formats: CycloneDX and SPDX. Choose a licence for your own project at choosealicense.com.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><b>Assuming public code is free to use.</b> No licence means no permission.</li><li><b>Missing copyleft deep in the tree</b>, especially AGPL in SaaS.</li><li><b>Forgetting attribution</b> required by permissive licences.</li><li><b>Depending on abandoned packages</b> for critical paths.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Keep an allowed-licences list and check it in CI.</li><li>Generate an SBOM for every release.</li><li>Prefer actively maintained packages with more than one maintainer for critical code.</li><li>Give back: report bugs well, send fixes, sponsor what you depend on.</li></ol><p><i>This lesson explains common practice, not legal advice; companies have their own policies.</i></p>` }
  ],
  recap: ['Permissive licences allow closed use with attribution.', 'Copyleft requires sharing your changes when you distribute (AGPL: also over a network).', 'No licence means no permission.', 'SPDX ids and SBOMs let tools check licences automatically.', 'Maintenance health is a risk too.'],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'os-sort', title: 'Can a closed SaaS product use it as-is?',
      instructions: '<p>A company runs a closed-source web service. Sort each licence by whether it can use the package normally.</p>',
      buckets: ['Fine with attribution', 'Needs care or a decision'],
      items: [
        { text: 'MIT', bucket: 'Fine with attribution', why: 'Permissive.' },
        { text: 'Apache-2.0', bucket: 'Fine with attribution', why: 'Permissive with a patent grant.' },
        { text: 'AGPL-3.0', bucket: 'Needs care or a decision', why: 'Network use triggers sharing.' },
        { text: 'BSD-3-Clause', bucket: 'Fine with attribution', why: 'Permissive.' },
        { text: 'No licence file', bucket: 'Needs care or a decision', why: 'All rights reserved.' }
      ],
      hint: 'Permissive vs copyleft vs nothing.'
    },
    {
      id: 'os-code', title: 'Licence gate for CI',
      instructions: '<p>Write <code>licenceReport(packages, allowed)</code>. <code>packages</code> is an array of <code>{ name, license }</code> (license may be missing). Return <code>{ ok, blocked }</code> where <code>blocked</code> lists the names whose licence is missing or not in <code>allowed</code> (sorted A to Z), and <code>ok</code> is true when nothing is blocked.</p>',
      starter: `function licenceReport(packages, allowed) {
}

console.log(licenceReport([{ name: 'chart', license: 'MIT' }, { name: 'pdf', license: 'AGPL-3.0' }], ['MIT', 'Apache-2.0']));`,
      solution: `function licenceReport(packages, allowed) {
  const blocked = packages.filter((p) => !p.license || !allowed.includes(p.license)).map((p) => p.name).sort();
  return { ok: blocked.length === 0, blocked };
}

console.log(licenceReport([{ name: 'chart', license: 'MIT' }, { name: 'pdf', license: 'AGPL-3.0' }], ['MIT', 'Apache-2.0']));`,
      tests: `
        test('blocks AGPL', () => assertEqual(licenceReport([{ name: 'pdf', license: 'AGPL-3.0' }], ['MIT']), { ok: false, blocked: ['pdf'] }));
        test('missing licence blocked', () => assertEqual(licenceReport([{ name: 'x' }], ['MIT']).blocked, ['x']));
        test('all fine', () => assertEqual(licenceReport([{ name: 'a', license: 'MIT' }], ['MIT']), { ok: true, blocked: [] }));
        test('sorted', () => assertEqual(licenceReport([{ name: 'z', license: 'GPL-3.0' }, { name: 'b' }], ['MIT']).blocked, ['b', 'z']));
      `,
      hint: 'filter, then map to names, then sort.'
    }
  ],
  quiz: [
    { q: 'Which licence family allows use in closed products with attribution?', options: ['Permissive', 'Strong copyleft', 'None'], answer: 0, explain: 'MIT, BSD, Apache.' },
    { q: 'What makes AGPL different from GPL?', options: ['It is permissive', 'Offering the software over a network also triggers sharing', 'It has no conditions'], answer: 1, explain: 'Built for SaaS.' },
    { q: 'Code on GitHub with no licence is:', options: ['Public domain', 'All rights reserved', 'MIT by default'], answer: 1, explain: 'No permission is granted.' },
    { q: 'What is an SBOM?', options: ['A build tool', 'A list of all components and their licences and versions', 'A testing framework'], answer: 1, explain: 'Software bill of materials.' },
    { q: 'The "bus factor" measures:', options: ['How many maintainers could disappear before a project stalls', 'Download speed', 'Bundle size'], answer: 0, explain: 'One maintainer = high risk.' },
    { q: 'Apache 2.0 adds what over MIT?', options: ['Copyleft', 'An explicit patent grant', 'A ban on commercial use'], answer: 1, explain: 'Plus notes on changes.' }
  ],
  project: {
    id: 'os-project', title: 'An open-source policy for a small company', kind: 'decision',
    instructions: '<p>Write a one-page policy for a 20-person company that ships a closed SaaS product and a mobile app.</p>',
    prompts: [{ label: 'Allowed, review-needed and banned licences.', rows: 4 }, { label: 'How you check it automatically, and maintenance rules.', rows: 4 }],
    checklist: ['Permissive allowed.', 'AGPL and unlicensed blocked or reviewed.', 'CI licence check and SBOM.', 'Attribution page in apps.', 'Maintenance criteria for critical dependencies.'],
    model: '<p>Allowed: MIT, BSD-2/3, ISC, Apache-2.0, Zlib. Review: LGPL, MPL-2.0 (file-level copyleft), GPL in tools that are not shipped. Banned in shipped code: AGPL, SSPL, missing licence. CI runs license-checker / pip-licenses on every PR and fails on banned ids; each release attaches a CycloneDX SBOM. The web and mobile apps include a generated third-party notices screen. Critical dependencies need a release in the last 12 months, more than one maintainer or a foundation, and a security policy; otherwise an owner is named to watch or replace them. The company sponsors its top five dependencies.</p>',
    hint: 'Allowed list, automation, attribution, health.'
  }
});

window.LESSONS.push({
  id: 'semver',
  title: 'Versions and semantic versioning',
  summary: 'What MAJOR.MINOR.PATCH promises, how ranges like ^1.4.2 and ~1.4.2 pick versions, pre-releases, and what happens when a library breaks the promise.',
  sections: [
    { heading: 'The problem', html: `<p>Your <code>package.json</code> says <code>"axios": "^1.6.0"</code>. A teammate installs today and gets 1.7.4; CI installed last month and got 1.6.8. Then a library ships 3.0.0 and your build breaks. Version numbers are a communication system between library authors and you, and ranges decide which versions you actually get.</p>` },
    { heading: 'How it works', html: `<p><b>Semantic versioning</b> (semver) numbers releases <code>MAJOR.MINOR.PATCH</code>:</p><ul><li><b>PATCH</b> (1.4.2 → 1.4.3): bug fixes only, nothing you rely on changes.</li><li><b>MINOR</b> (1.4.2 → 1.5.0): new features, backwards compatible.</li><li><b>MAJOR</b> (1.4.2 → 2.0.0): breaking changes; you may need to change code.</li></ul><p>Before 1.0.0, anything may change: many tools treat 0.x minors as breaking.</p><p><b>Ranges</b> in npm-style manifests:</p><ul><li><code>1.4.2</code>: exactly that version.</li><li><code>^1.4.2</code> (caret): compatible updates: <code>&gt;=1.4.2 &lt;2.0.0</code>. For 0.x it is stricter: <code>^0.4.2</code> means <code>&gt;=0.4.2 &lt;0.5.0</code>.</li><li><code>~1.4.2</code> (tilde): patch updates only: <code>&gt;=1.4.2 &lt;1.5.0</code>.</li><li><code>&gt;=1.2 &lt;3</code>, <code>1.x</code>, <code>*</code>: wider ranges.</li></ul><p>Try ranges in the widget below and see which versions match.</p>` },
    { heading: 'Under the hood', html: `<p><b>Pre-releases</b> such as <code>2.0.0-beta.3</code> sort before <code>2.0.0</code> and are only matched by ranges that mention a pre-release of the same version. <b>Build metadata</b> after <code>+</code> is ignored for ordering.</p><p>Ecosystems spell ranges differently: Python uses PEP 440 (<code>requests&gt;=2.31,&lt;3</code>, <code>~=2.31</code> means compatible release), Maven uses <code>[1.0,2.0)</code>, Cargo treats <code>1.4.2</code> as <code>^1.4.2</code>. Swift Package Manager uses <code>.upToNextMajor(from: "1.4.2")</code>, and Gradle has version catalogs. The <b>lockfile</b> (Chapter 4) records the exact versions a range resolved to, so everyone installs the same thing.</p><p>Semver is a promise, not a guarantee: a "minor" release can break you by accident. That is why tests and lockfiles matter.</p>` },
    { heading: 'Worked example', html: `<p>Available versions: 1.3.9, 1.4.0, 1.4.2, 1.4.7, 1.5.0, 1.9.1, 2.0.0-rc.1, 2.0.0.</p><ul><li><code>^1.4.2</code> → 1.4.2, 1.4.7, 1.5.0, 1.9.1; the newest is <b>1.9.1</b>.</li><li><code>~1.4.2</code> → 1.4.2, 1.4.7; newest <b>1.4.7</b>.</li><li><code>&gt;=2.0.0-rc.1</code> → 2.0.0-rc.1, 2.0.0.</li><li><code>1.4.2</code> → only 1.4.2.</li></ul>` },
    { heading: 'In real tools', html: `<p><code>npm view axios versions</code>, <code>npm outdated</code>, <code>npm install axios@^1.6</code>, the semver calculator at semver.npmjs.com, <code>pip index versions requests</code>, <code>pip install "requests~=2.31"</code>, Dependabot and Renovate (Chapter 27) which open upgrade PRs. Conventional Commits plus semantic-release can choose the next version number from commit messages.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><b>Using <code>*</code> or <code>latest</code></b> in production manifests.</li><li><b>Forgetting the 0.x rule</b>: <code>^0.4.2</code> does not accept 0.5.0.</li><li><b>Trusting semver blindly</b> without tests.</li><li><b>Publishing breaking changes as a minor</b> in your own library.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use caret ranges for apps plus a committed lockfile.</li><li>Read the changelog before every major upgrade.</li><li>Follow semver strictly when you publish.</li><li>Upgrade often, in small steps, with tests.</li></ol>` }
  ],
  recap: ['MAJOR breaks, MINOR adds, PATCH fixes.', '^ allows minor and patch updates; ~ allows patch updates.', 'Below 1.0.0 the caret is stricter.', 'Pre-releases sort before their release.', 'Semver is a promise; tests and lockfiles are the safety net.'],
  exercises: [
    {
      id: 'semver-code', title: 'Implement caret and tilde',
      instructions: '<p>Write <code>satisfies(version, range)</code> for plain versions (<code>MAJOR.MINOR.PATCH</code>, no pre-release) and ranges written as <code>1.4.2</code> (exact), <code>^1.4.2</code> or <code>~1.4.2</code>. Caret: same major, and not lower than the range; for major 0, same minor too (and for 0.0.x, exact). Tilde: same major and minor, not lower. Then write <code>maxSatisfying(versions, range)</code> returning the highest matching version or <code>null</code>.</p>',
      starter: `function satisfies(version, range) {
}

function maxSatisfying(versions, range) {
}

console.log(maxSatisfying(['1.4.2', '1.4.7', '1.5.0', '2.0.0'], '^1.4.2'));`,
      solution: `function parse(v) { return v.split('.').map(Number); }
function cmp(a, b) { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; }

function satisfies(version, range) {
  const v = parse(version);
  const op = range[0] === '^' || range[0] === '~' ? range[0] : '';
  const r = parse(op ? range.slice(1) : range);
  if (cmp(v, r) < 0) return false;
  if (op === '') return cmp(v, r) === 0;
  if (op === '~') return v[0] === r[0] && v[1] === r[1];
  if (r[0] > 0) return v[0] === r[0];
  if (r[1] > 0) return v[0] === 0 && v[1] === r[1];
  return cmp(v, r) === 0;
}

function maxSatisfying(versions, range) {
  const ok = versions.filter((v) => satisfies(v, range)).sort((a, b) => cmp(parse(a), parse(b)));
  return ok.length ? ok[ok.length - 1] : null;
}

console.log(maxSatisfying(['1.4.2', '1.4.7', '1.5.0', '2.0.0'], '^1.4.2'));`,
      tests: `
        test('caret takes minors', () => assertEqual(maxSatisfying(['1.4.2', '1.4.7', '1.5.0', '1.9.1', '2.0.0'], '^1.4.2'), '1.9.1'));
        test('tilde takes patches', () => assertEqual(maxSatisfying(['1.4.2', '1.4.7', '1.5.0'], '~1.4.2'), '1.4.7'));
        test('caret below range', () => assertEqual(satisfies('1.4.1', '^1.4.2'), false));
        test('0.x caret is strict', () => { assertEqual(satisfies('0.5.0', '^0.4.2'), false); assertEqual(satisfies('0.4.9', '^0.4.2'), true); });
        test('exact', () => { assertEqual(satisfies('1.4.2', '1.4.2'), true); assertEqual(satisfies('1.4.3', '1.4.2'), false); });
        test('numeric not text order', () => assertEqual(maxSatisfying(['1.9.0', '1.10.0'], '^1.0.0'), '1.10.0'));
        test('none', () => assertEqual(maxSatisfying(['2.0.0'], '^1.0.0'), null));
      `,
      hint: 'Compare as numbers, not strings: 1.10.0 is newer than 1.9.0.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'semver-bump', title: 'Which number to bump?',
      instructions: '<p>Your library renames the option <code>timeout</code> to <code>timeoutMs</code> and removes the old name. You are on 3.2.5. Next version?</p>',
      options: [{ text: '3.2.6', why: 'Patch is for fixes only.' }, { text: '3.3.0', why: 'Minor must stay compatible.' }, { text: '4.0.0', why: 'Correct: removing an option breaks callers.' }],
      answer: 2, hint: 'Will existing code still work?'
    }
  ],
  quiz: [
    { q: 'Which versions does ~2.3.1 allow?', options: ['>=2.3.1 <2.4.0', '>=2.3.1 <3.0.0', 'Only 2.3.1'], answer: 0, explain: 'Tilde: patches only.' },
    { q: '^0.4.2 allows 0.5.0?', options: ['Yes', 'No'], answer: 1, explain: 'Below 1.0 the caret keeps the minor.' },
    { q: 'A new backwards-compatible feature bumps:', options: ['PATCH', 'MINOR', 'MAJOR'], answer: 1, explain: 'Compatible additions.' },
    { q: 'Where does 2.0.0-beta.1 sort?', options: ['After 2.0.0', 'Before 2.0.0', 'Equal to 2.0.0'], answer: 1, explain: 'Pre-releases come first.' },
    { q: 'Which is newer?', options: ['1.9.0', '1.10.0'], answer: 1, explain: 'Compare numbers, not text.' },
    { q: 'Python\'s ~=2.31 means:', options: ['>=2.31, ==2.*', 'Exactly 2.31', 'Anything'], answer: 0, explain: 'Compatible release.' }
  ],
  project: {
    id: 'semver-project', title: 'Version policy for your team', kind: 'decision',
    instructions: '<p>Your team has five services in Node and two in Python, plus one shared internal library. Write the rules for ranges, lockfiles, upgrades and how the shared library is versioned.</p>',
    prompts: [{ label: 'Ranges and lockfiles in apps.', rows: 3 }, { label: 'Upgrade routine.', rows: 3 }, { label: 'Versioning the shared library.', rows: 3 }],
    checklist: ['Caret (or ~=) plus committed lockfiles.', 'No * or latest.', 'Regular automated upgrade PRs with tests.', 'Changelog read for majors.', 'Strict semver and a changelog for the shared library.'],
    model: '<p>Apps use ^ ranges (Python ~=) and commit package-lock.json / uv.lock; CI installs with npm ci / uv sync --frozen. Renovate opens weekly grouped PRs for minors and patches, auto-merged when tests pass; majors get their own PR and an owner who reads the changelog. The shared library follows semver strictly: breaking changes only in majors with a migration note, generated releases from Conventional Commits, and a deprecation warning one minor before removal.</p>',
    hint: 'Ranges + lockfiles + routine + strict semver.'
  }
});

window.LESSONS.push({
  id: 'readdocs',
  title: 'Reading docs, changelogs and source code',
  summary: 'How experienced developers learn a new library fast: the kinds of documentation, reading a changelog and migration guide, jumping into a package\'s source, and asking good questions.',
  sections: [
    { heading: 'The problem', html: `<p>You hit <code>TypeError: Cannot read properties of undefined (reading 'data')</code> after upgrading a library. A beginner searches the error, copies the first answer, and hopes. An experienced developer opens the changelog, finds that the response shape changed in 2.0, reads the migration guide, and checks the library's source to confirm. Reading documentation well is one of the most valuable skills in this course.</p>` },
    { heading: 'How it works', html: `<p>Good projects follow the <b>Diátaxis</b> idea: four kinds of documentation for four needs.</p><ul><li><b>Tutorials</b>: learning by doing, start to finish ("Build your first app").</li><li><b>How-to guides</b>: steps for one task ("How to add authentication").</li><li><b>Reference</b>: every function, option and type, precise and complete (API docs, often generated).</li><li><b>Explanation</b>: concepts and design reasons ("How rendering works").</li></ul><p>Plus project files: the <b>README</b> (what it is, install, quick start), <b>CHANGELOG</b> or GitHub Releases (what changed per version), <b>migration guides</b> (how to move between majors), <b>issues and discussions</b> (known bugs and answers), and the <b>source</b>. The workflow below walks through debugging an upgrade with these sources in order.</p>` },
    { heading: 'Under the hood', html: `<p>Reading a package's source is easier than it looks. Your installed copy is on disk: <code>node_modules/axios/</code> or <code>.venv/lib/python3.12/site-packages/requests/</code>. Start from the entry point (<code>main</code> or <code>exports</code> in <code>package.json</code>, <code>__init__.py</code> in Python), use "Go to definition" in your editor, and follow only the path your call takes. Type definitions (<code>.d.ts</code> files, Python type hints) are compact reference docs.</p><p>Changelogs often follow <b>Keep a Changelog</b> headings (Added, Changed, Deprecated, Removed, Fixed, Security). Search them for the function you use. <b>Deprecation warnings</b> printed at runtime tell you what will break in the next major.</p>` },
    { heading: 'Worked example', html: `<ol><li>Error after upgrading <code>fetch-wrapper</code> from 1.8 to 2.0.</li><li>Changelog 2.0.0, "Changed": <i>get() now returns the parsed body directly instead of { data }</i>.</li><li>Migration guide: replace <code>res.data</code> with <code>res</code>.</li><li>Source check: <code>get()</code> returns <code>await response.json()</code>. Confirmed.</li><li>Search issues for "2.0 data": one open bug about empty bodies; note it.</li></ol>` },
    { heading: 'In real tools', html: `<p>MDN for web APIs, devdocs.io for offline docs across many libraries, the official docs of each framework, TypeScript's hover and "Go to definition" in VS Code, <code>npm docs &lt;package&gt;</code>, <code>pydoc</code> and <code>help()</code> in Python, Dash and Zeal offline browsers, GitHub's code search, and Stack Overflow for searching issues others hit.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><b>Reading docs for the wrong version.</b> Check the version picker.</li><li><b>Copying snippets without reading the reference</b> for the options they use.</li><li><b>Skipping the changelog</b> before upgrading a major.</li><li><b>Opening an issue without a minimal reproduction.</b></li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Read the README and the "concepts" page before writing code.</li><li>Keep the reference open while you code.</li><li>Read changelogs for every major and skim them for minors.</li><li>Go to the source when docs are unclear.</li><li>Ask questions with version, minimal code, expected and actual results.</li></ol>` }
  ],
  recap: ['Tutorials, how-to guides, reference and explanation serve different needs.', 'Changelogs and migration guides explain upgrades.', 'Installed source is on disk: read it from the entry point.', 'Check the docs version matches yours.', 'Good questions include a minimal reproduction.'],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'docs-match', title: 'Which document do you open?',
      instructions: '<p>Sort each need into the best source.</p>',
      buckets: ['Reference', 'Tutorial', 'Changelog', 'Migration guide', 'Explanation'],
      items: [
        { text: 'Every option of the retry() function', bucket: 'Reference', why: 'Precise and complete.' },
        { text: 'Build a first small app from scratch', bucket: 'Tutorial', why: 'Learning by doing.' },
        { text: 'What changed between 3.1 and 3.2', bucket: 'Changelog', why: 'Per-version changes.' },
        { text: 'Move a project from v4 to v5', bucket: 'Migration guide', why: 'Steps between majors.' },
        { text: 'Why the library caches responses', bucket: 'Explanation', why: 'Concepts and design reasons.' }
      ],
      hint: 'Learning, doing, looking up, understanding, upgrading.'
    },
    {
      kind: 'scenario', type: 'order', id: 'docs-steps', title: 'Debug an upgrade in order',
      instructions: '<p>Put the steps in a sensible order.</p>',
      items: ['Read the exact error and stack trace', 'Check which versions changed in the lockfile', 'Read the changelog and migration guide for those versions', 'Confirm in the installed source', 'Search the issue tracker', 'Open an issue with a minimal reproduction if it is a bug'],
      hint: 'From what you see, to what changed, to what the authors say, to proof.'
    }
  ],
  quiz: [
    { q: 'Where do you find every parameter of a function?', options: ['Tutorial', 'Reference docs', 'README badge'], answer: 1, explain: 'Precise and complete.' },
    { q: 'Keep a Changelog groups entries under:', options: ['Added, Changed, Deprecated, Removed, Fixed, Security', 'Monday to Friday', 'Frontend and backend'], answer: 0, explain: 'Standard headings.' },
    { q: 'Where is an installed npm package\'s code?', options: ['Only on GitHub', 'In node_modules/<name>', 'Inside package.json'], answer: 1, explain: 'On your disk.' },
    { q: 'A deprecation warning means:', options: ['The feature is already gone', 'It still works but will be removed later', 'Nothing'], answer: 1, explain: 'Act before the next major.' },
    { q: 'What makes a good bug report?', options: ['"It doesn\'t work"', 'Versions, minimal code, expected and actual results', 'A screenshot of the whole IDE'], answer: 1, explain: 'Maintainers can reproduce it.' },
    { q: 'First thing to check when docs and behaviour disagree:', options: ['The docs version matches yours', 'Your keyboard', 'The licence'], answer: 0, explain: 'Docs for 3.x won\'t match 2.x.' }
  ],
  project: {
    id: 'docs-project', title: 'Learn a library in one hour', kind: 'decision',
    instructions: '<p>Your lead asks you to evaluate a charting library you have never used and report in an hour. Write the plan: which documents, in which order, and what you will produce.</p>',
    prompts: [{ label: 'Reading plan with time boxes.', rows: 4 }, { label: 'What you check in the changelog, issues and source.', rows: 3 }, { label: 'The short report you will write.', rows: 3 }],
    checklist: ['README and concepts first.', 'Tutorial or quick start hands-on.', 'Reference for the features needed.', 'Changelog cadence and breaking changes.', 'Issues and maintenance signals.', 'A small proof of concept.'],
    model: '<p>10 min README + concepts page; 15 min tutorial to render one chart; 10 min reference for the three chart types we need, plus accessibility and SSR notes; 10 min changelog (release cadence, how often majors break) and issues (open bugs on our chart types, response time); 10 min source skim of the entry point and bundle size via its package.json; 5 min write-up: fit for our needs, risks, size, licence, recommendation.</p>',
    hint: 'Concepts → hands-on → reference → health → proof.'
  }
});

// Final exam questions for Chapter 1
(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Which statement describes a framework rather than a library?', options: ['You call its functions when you want', 'It calls your registered code when events happen', 'It only formats code'], answer: 1, explain: 'Inversion of control.' },
  { q: 'An SDK for a web API usually adds:', options: ['A new protocol', 'Typed functions, auth, retries and errors for one language', 'A database'], answer: 1, explain: 'It sends the same HTTP requests more conveniently.' },
  { q: 'A closed SaaS product wants to use an AGPL-3.0 library. What is the concern?', options: ['None', 'Offering it over the network can oblige you to publish your source', 'AGPL bans commercial use'], answer: 1, explain: 'Network copyleft.' },
  { q: 'Which versions does ^2.3.0 allow?', options: ['>=2.3.0 <3.0.0', '>=2.3.0 <2.4.0', 'Only 2.3.0'], answer: 0, explain: 'Caret allows minor and patch updates.' },
  { q: 'You need every option of one function. Which documentation do you open?', options: ['Tutorial', 'Reference', 'Explanation'], answer: 1, explain: 'Reference docs are complete and precise.' }
);

// Chapter 1 · labs, workflows and pictures
(function () {
  var C = FW3D.C;
  FWPICS.push({ lesson: 'libvsfw', file: 'ch01-lib-fw-tool.jpg', title: 'Three ways other people\'s code meets yours',
    alt: 'Three wooden dioramas. Library: a robot developer takes labelled blocks (HTTP, LOG, CACHE, PARSE) off a shelf when it needs them. Framework: the robot drops puzzle pieces into a house frame, and the frame\'s mechanical arm decides when to use them. Tool: a robot inspects a model house from outside with a magnifying glass and a ruler.',
    caption: 'Library: you take what you need, when you need it. Framework: you fill the slots, and the framework decides when to use them. Tool: it works on your code from the outside.' });

  FW3D.labs.push({
    id: 'who-calls-whom', lesson: 'libvsfw', kicker: '3D lab · inversion of control', title: 'Who calls whom?',
    brief: 'A small price API built with Express. Follow the arrows: the framework calls your handler, your code calls a library, and a tool reads your files from outside. Then try to reuse a pricing rule that is stuck inside the handler.',
    stats: ['Item', 'Now at', 'Result'],
    stations: [
      { id: 'browser', name: 'BROWSER', sub: 'GET /price/mug', color: C.lake, model: 'laptop', x: -10, z: 0 },
      { id: 'fw', name: 'FRAMEWORK', sub: 'Express (owns the loop)', color: C.persimmon, model: 'server', x: -5, z: 0 },
      { id: 'handler', name: 'YOUR HANDLER', sub: 'priceHandler(req, res)', color: C.mustard, model: 'desk', x: 0, z: 0 },
      { id: 'logic', name: 'YOUR LOGIC', sub: 'pricing.js · price(sku)', color: C.moss, model: 'gears', x: 5, z: 0 },
      { id: 'lib', name: 'LIBRARY', sub: 'date-fns · format()', color: C.plum, model: 'book', x: 10, z: 0 },
      { id: 'cli', name: 'CLI SCRIPT', sub: 'nightly-report.js', color: C.teal, model: 'terminal', x: 5, z: -5.5 },
      { id: 'tool', name: 'TOOL', sub: 'ESLint (reads files)', color: C.rose, model: 'bench', x: -5, z: -5.5 }
    ],
    tracks: [['browser', 'fw'], ['fw', 'handler'], ['handler', 'logic'], ['logic', 'lib'], ['cli', 'logic']],
    code: [
      { f: 'app.js' },
      { id: 'a1', t: "const app = express();" },
      { id: 'a2', t: "app.get('/price/:sku', priceHandler); <c>// register: Express will call it</c>" },
      { id: 'a3', t: "app.listen(3000);                     <c>// Express owns the loop now</c>" },
      { f: 'handlers.js' },
      { id: 'h1', t: "function priceHandler(req, res) {" },
      { id: 'h2', t: "  res.json(price(req.params.sku));     <c>// calls YOUR logic</c>" },
      { id: 'h3', t: "}" },
      { f: 'pricing.js' },
      { id: 'p1', t: "const { format } = require('date-fns'); <c>// a library</c>" },
      { id: 'p2', t: "function price(sku) {\n  return { sku, amount: 1999, validUntil: format(new Date(), 'yyyy-MM-dd') };\n}" },
      { f: 'nightly-report.js' },
      { id: 'c0', t: "priceHandler({ params: { sku: 'mug' } }); <c>// reuse the handler?</c>" },
      { id: 'c1', t: "console.log(price('mug'));            <c>// reuse the plain logic</c>" }
    ],
    scenarios: [
      { key: 'fw', label: 'Framework calls you', tone: 'ok', item: 'GET /price/mug', steps: [
        { at: 'browser', pk: 'req', title: 'A request arrives', text: 'A browser asks for the price of a mug. Your code is not running yet: nothing in your files is waiting in a loop.' },
        { at: 'fw', pk: 'req', title: 'Express owns the loop', text: 'Express is listening on port 3000. When the request arrives it looks in its table for whoever <b>registered</b> for <code>GET /price/:sku</code>.', lines: ['a2', 'a3'] },
        { at: 'handler', pk: 'req', title: 'The framework calls you', text: 'Express calls <code>priceHandler</code> and hands it <code>req</code> and <code>res</code>. You never called it yourself. This is inversion of control: "don\'t call us, we\'ll call you".', lines: ['h1', 'h2'] },
        { at: 'logic', pk: 'req', title: 'Your handler calls your logic', text: 'The handler stays thin: it reads the SKU and calls a plain function, <code>price()</code>, that knows nothing about HTTP.', lines: ['p2'] },
        { at: 'lib', pk: 'req', title: 'You call a library', text: 'Your logic calls <code>format()</code> from date-fns. Here <b>you</b> are in charge: you decide when to call it, and control comes straight back with a string.', lines: ['p1', 'p2'] },
        { at: 'logic', pk: 'res', tag: '{ amount: 1999 }', title: 'Control returns to you', text: 'The library returned. Your function builds the price object and returns it.', lines: ['p2'] },
        { at: 'fw', pk: 'res', tag: '200 OK', title: 'Back through the framework', text: '<code>res.json()</code> hands the answer back to Express, which writes the HTTP response.', lines: ['h2'] },
        { at: 'browser', pk: 'res', tag: '200 OK', result: '200 OK', title: 'Response delivered', text: 'Two directions in one request: the framework called you, and you called the library.' }
      ] },
      { key: 'tool', label: 'A tool works from outside', tone: 'ok', item: 'npx eslint .', steps: [
        { at: 'tool', pk: 'req', title: 'Tools run before you ship', text: 'ESLint is a tool: you run it on your machine or in CI. It reads your <b>files</b> as text; it does not run inside the server.' },
        { at: 'handler', pk: 'warn', tag: '1 warning', title: 'It inspects your code', text: 'It finds an unused variable in <code>handlers.js</code> and reports it. Nothing about the running app changed.', lines: ['h1'] },
        { at: 'tool', pk: 'res', tag: '0 errors', result: '0 errors, 1 warning', title: 'Nothing ships', text: 'The report goes to you. ESLint is a development dependency: it never reaches production (Chapter 4).' }
      ] },
      { key: 'stuck', label: 'Logic stuck in the handler', tone: 'bad', item: "price for 'mug'", bad: ['c0'], hide: ['logic'], steps: [
        { at: 'cli', pk: 'req', title: 'A script needs the same price', text: 'A nightly report must print today\'s price. In this version, the pricing rule was written <b>inside</b> <code>priceHandler</code>, so there is no <code>pricing.js</code>.', lines: ['c0'] },
        { at: 'handler', pk: 'stuck', title: 'The handler needs Express', text: 'The script calls the handler directly with a fake request. But the handler ends with <code>res.json(...)</code>, and there is no <code>res</code>: only Express creates real requests and responses.', lines: ['c0', 'h2'],
          pop: { kind: 'red', t: 'Flow broken: TypeError: res is undefined', p: 'Framework code expects the framework to call it with real req and res objects. Move the pricing rule into a plain function (pricing.js) that both the handler and the script can call.', fix: 'reuse', fixStep: 0 } }
      ] },
      { key: 'reuse', label: 'Reuse plain logic', tone: 'ok', item: "price('mug')", steps: [
        { at: 'cli', pk: 'req', title: 'The script calls the plain function', text: 'The rule lives in <code>pricing.js</code>. The script imports it and calls <code>price(\'mug\')</code>. No framework needed.', lines: ['c1'] },
        { at: 'logic', pk: 'req', title: 'Same logic, no HTTP', text: 'The function only needs a SKU. It is easy to test and to reuse from a CLI, a job or another framework.', lines: ['p2'] },
        { at: 'lib', pk: 'req', title: 'It still uses the library', text: 'It calls date-fns exactly as before.', lines: ['p1'] },
        { at: 'cli', pk: 'res', tag: '{ amount: 1999 }', result: 'printed', title: 'Reused', text: 'Keep business rules in plain code that frameworks call. Then the framework is a thin layer you could even replace.' }
      ] }
    ]
  });

  FWFLOW.labs.push({
    id: 'sdk-journey', lesson: 'ecosystem', kicker: 'Workflow', title: 'From npm install to a charged card',
    brief: 'Where each word lives: the registry, the package manager, the SDK in node_modules, the runtime, and the web API.',
    w: 900, h: 330,
    nodes: [
      { id: 'reg', x: 10, y: 30, w: 140, h: 60, label: 'Registry', sub: 'npmjs.com', color: '#7a4b78', shape: 'cloud' },
      { id: 'pm', x: 240, y: 30, w: 170, h: 60, label: 'Package manager', sub: 'npm install stripe', color: '#d99a12' },
      { id: 'nm', x: 460, y: 30, w: 190, h: 60, label: 'node_modules/stripe', sub: 'the SDK package', color: '#3f7fb3', shape: 'doc' },
      { id: 'app', x: 20, y: 200, w: 170, h: 64, label: 'Your code', sub: 'checkout.js', color: '#d9622b' },
      { id: 'sdk', x: 240, y: 200, w: 170, h: 64, label: 'SDK function', sub: 'paymentIntents.create', color: '#3f7fb3' },
      { id: 'rt', x: 460, y: 200, w: 190, h: 64, label: 'Runtime', sub: 'Node.js · HTTPS', color: '#5f8a2e', shape: 'pill' },
      { id: 'api', x: 700, y: 200, w: 180, h: 64, label: 'Web API', sub: 'POST /v1/payment_intents', color: '#17807a', shape: 'cloud' }
    ],
    edges: [
      { from: 'pm', to: 'reg', label: 'download' }, { from: 'pm', to: 'nm', label: 'unpack' },
      { from: 'app', to: 'sdk', label: 'call' }, { from: 'nm', to: 'sdk', dashed: true, label: 'require()', bend: -0.1 }, { from: 'sdk', to: 'rt', label: 'build request' }, { from: 'rt', to: 'api', label: 'HTTPS' }, { from: 'api', to: 'app', label: 'JSON → object', bend: 0.28 }
    ],
    steps: [
      { title: 'Install the SDK', text: '<code>npm install stripe</code>: the package manager asks the <b>registry</b> for the package and its dependencies.', on: ['pm', 'reg'], go: [['pm', 'reg']] },
      { title: 'It lands on disk', text: 'npm unpacks it into <code>node_modules/stripe</code> and records the exact version in the lockfile.', on: ['pm', 'nm'], go: [['pm', 'nm']] },
      { title: 'Your code calls the SDK', text: '<code>require(\'stripe\')</code> loads it; you call <code>stripe.paymentIntents.create({ amount: 2000 })</code>.', on: ['app', 'sdk', 'nm'], go: [['nm', 'sdk'], ['app', 'sdk']] },
      { title: 'The SDK builds an HTTP request', text: 'It adds your key in the <code>Authorization</code> header, encodes the body, and asks the <b>runtime</b> (Node.js) to send it over HTTPS, with retries.', on: ['sdk', 'rt'], go: [['sdk', 'rt']] },
      { title: 'The web API answers', text: 'The request hits the <b>API endpoint</b>. The answer comes back as JSON, and the SDK turns it into an object (or a typed error).', on: ['rt', 'api', 'app'], go: [['rt', 'api'], ['api', 'app']] }
    ]
  });

  FWFLOW.labs.push({
    id: 'upgrade-debug', lesson: 'readdocs', kicker: 'Workflow', title: 'Debugging an upgrade like a professional',
    brief: 'After upgrading, <code>res.data</code> is undefined. Follow the sources an experienced developer checks, in order.',
    w: 900, h: 300,
    nodes: [
      { id: 'err', x: 20, y: 40, w: 160, h: 60, label: 'Error message', sub: "reading 'data'", color: '#c8372d' },
      { id: 'lock', x: 220, y: 40, w: 160, h: 60, label: 'Lockfile diff', sub: '1.8.3 → 2.0.1', color: '#d99a12', shape: 'doc' },
      { id: 'log', x: 420, y: 40, w: 160, h: 60, label: 'Changelog', sub: '2.0.0 · Changed', color: '#3f7fb3', shape: 'doc' },
      { id: 'mig', x: 620, y: 40, w: 160, h: 60, label: 'Migration guide', sub: 'res.data → res', color: '#17807a', shape: 'doc' },
      { id: 'src', x: 320, y: 190, w: 200, h: 60, label: 'Installed source', sub: 'node_modules/fetch-wrapper', color: '#7a4b78' },
      { id: 'iss', x: 570, y: 190, w: 180, h: 60, label: 'Issue tracker', sub: 'search "2.0 data"', color: '#5f8a2e', shape: 'pill' },
      { id: 'fix', x: 60, y: 190, w: 180, h: 60, label: 'Fix + test', sub: 'commit', color: '#d9622b', shape: 'pill' }
    ],
    edges: [{ from: 'err', to: 'lock' }, { from: 'lock', to: 'log' }, { from: 'log', to: 'mig' }, { from: 'mig', to: 'src' }, { from: 'src', to: 'iss' }, { from: 'iss', to: 'fix', bend: -0.12 }],
    steps: [
      { title: 'Read the whole error', text: 'The stack trace points at <code>orders.js:14</code>, reading <code>.data</code> from what <code>get()</code> returned.', on: ['err'] },
      { title: 'What changed?', text: 'The lockfile diff shows <code>fetch-wrapper</code> went from 1.8.3 to 2.0.1. A <b>major</b> bump: breaking changes are allowed.', on: ['err', 'lock'], go: [['err', 'lock']] },
      { title: 'Read the changelog', text: '2.0.0, Changed: <i>get() now returns the parsed body instead of { data }</i>.', on: ['lock', 'log'], go: [['lock', 'log']] },
      { title: 'Follow the migration guide', text: 'Replace <code>res.data</code> with <code>res</code>. It also lists two renamed options.', on: ['log', 'mig'], go: [['log', 'mig']] },
      { title: 'Confirm in the source', text: 'Go to definition: <code>get()</code> ends with <code>return await response.json()</code>. Confirmed.', on: ['mig', 'src'], go: [['mig', 'src']] },
      { title: 'Check known issues', text: 'One open issue: empty 204 responses throw. Note it and guard for it.', on: ['src', 'iss'], go: [['src', 'iss']] },
      { title: 'Fix, test, commit', text: 'Update the call sites, add a test for the 204 case, and mention the upgrade in the commit message.', on: ['iss', 'fix'], go: [['iss', 'fix']] }
    ]
  });
})();

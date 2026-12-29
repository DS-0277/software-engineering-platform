// Frameworks, Libraries & Tools · Chapter 28 · Developer tools and everyday libraries

window.LESSONS.push({
  id: 'apitools',
  title: 'API tools: curl, HTTPie, Postman and Bruno',
  summary: 'How developers poke at an API before and after writing code: curl and HTTPie in the terminal, Postman and Bruno for saved collections, environments and variables, reading status codes and headers, auth tokens, and turning a manual check into an automated test.',
  sections: [
    { heading: 'The problem', html: `<p>The bakery\'s new order API returns <code>422</code> for the mobile app but works from the website. Is the bug in the server, the app, or the request? Guessing from inside the app means rebuilding and tapping through screens each time. An API tool lets you send the exact request yourself, see the raw status, headers and body, change one thing, and send it again in seconds. Every backend and frontend developer keeps one or two of these within reach.</p>` },
    { heading: 'How it works', html: `<ul><li><b>curl</b> is on almost every machine. <code>curl -i URL</code> shows the response with headers; <code>-X POST</code> sets the method, <code>-H</code> adds a header, <code>-d</code> sends a body, <code>-v</code> shows the whole conversation including TLS and redirects.</li><li><b>HTTPie</b> (<code>http</code>) is friendlier for JSON: <code>http POST :3000/orders item=croissant qty:=12</code> builds the JSON body, sets the content type and colours the output.</li><li><b>Postman</b> and <b>Bruno</b> are GUI clients. You save requests in <b>collections</b>, swap <b>environments</b> (local, staging, production) that fill in <code>{{baseUrl}}</code> and <code>{{token}}</code>, and add small test scripts that check the response.</li><li><b>Bruno</b> stores each request as a plain text <code>.bru</code> file in your Git repo, so collections are reviewed and versioned with the code. Postman syncs to its cloud workspace by default; Insomnia and the VS Code REST Client (<code>.http</code> files) are other popular choices.</li><li>Most tools can <b>import an OpenAPI file</b> (Chapter 19) to create a request for every endpoint, and can <b>copy a request as curl</b> to paste into a bug report.</li></ul><p>Try it in the terminal lab: find out why an order is rejected.</p>` },
    { heading: 'Under the hood', html: `<p>All of these tools build the same thing: an HTTP message. A request line (<code>POST /orders HTTP/1.1</code>), headers (<code>Host</code>, <code>Content-Type</code>, <code>Authorization</code>), a blank line and a body. The response comes back as a status line, headers and a body. curl\'s <code>-v</code> prints lines starting with <code>&gt;</code> for what it sent and <code>&lt;</code> for what it received, so you can see exactly what crossed the wire. A browser adds things these tools don\'t: cookies, an <code>Origin</code> header and CORS checks. That is why a request can work in curl and fail in the browser: the server never checked CORS for curl, because curl never asked.</p>` },
    { heading: 'Worked example', html: `<pre><code># 1. What does the server really say?
curl -i https://api.bakery.example/orders -X POST \\
  -H "Authorization: Bearer $TOKEN" \\
  -H 'Content-Type: application/json' \\
  -d '{"item":"croissant","qty":"12"}'

HTTP/2 422
content-type: application/problem+json
{"title":"Validation failed","errors":{"qty":"must be a number"}}

# 2. The same request with HTTPie: qty:= sends a raw JSON number
http POST api.bakery.example/orders "Authorization:Bearer $TOKEN" item=croissant qty:=12
HTTP/1.1 201 Created
Location: /orders/981

# 3. Saved in Bruno as orders/create.bru (committed with the code)
post { url: {{baseUrl}}/orders  body: json }
headers { Authorization: Bearer {{token}} }
body:json { { "item": "croissant", "qty": 12 } }
tests { test("created", () =&gt; expect(res.status).to.equal(201)) }</code></pre><p>The mobile app sent <code>qty</code> as a string. The server was right; the client needed the fix.</p>` },
    { heading: 'In real tools', html: `<ul><li>Browser DevTools, Network tab: right-click a request, <b>Copy as cURL</b>, then replay or tweak it in the terminal.</li><li>Postman: collections, environments, the Collection Runner and Newman (its command-line runner) for CI.</li><li>Bruno: offline, Git-friendly <code>.bru</code> files and a CLI (<code>bru run</code>).</li><li>VS Code REST Client and JetBrains HTTP Client: <code>.http</code> files with <code>###</code> between requests, run from the editor.</li><li><code>jq</code> pairs with curl to pick fields out of JSON: <code>curl -s URL | jq '.items[0].name'</code>.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Pasting a real production token into a shared Postman workspace or a bug report.</li><li>Forgetting <code>Content-Type: application/json</code>, so the server sees the body as plain text.</li><li>Quoting trouble: in a shell, <code>$TOKEN</code> inside single quotes is not expanded. Use double quotes when you need the variable.</li><li>Concluding "the API works" from curl when the browser fails on CORS or cookies.</li><li>Leaving important checks as manual clicks instead of turning them into automated tests.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Start with <code>curl -i</code> or <code>-v</code> to see the raw truth.</li><li>Keep collections in the repo (Bruno or <code>.http</code> files) with variables, never secrets; load secrets from a local, ignored env file.</li><li>Use environments for base URLs and tokens, and colour-code production.</li><li>Attach a copy-as-curl command to every API bug report.</li><li>Promote important requests into automated API tests (Chapter 7) once they stabilise.</li></ul>` }
  ],
  recap: [
    'curl and HTTPie send exact requests from the terminal; -i and -v show headers.',
    'Postman and Bruno save collections with environments and tests.',
    'Bruno and .http files live in Git next to the code.',
    'Curl ignores CORS and cookies, so test the browser path too.'
  ],
  exercises: [
    {
      id: 'api-curl', title: 'Copy as cURL',
      instructions: '<p>Write <code>toCurl(req)</code>, the "Copy as cURL" button. <code>req</code> is <code>{ method, url, headers, json }</code> (<code>headers</code> and <code>json</code> are optional). Build an array of parts and join them with single spaces:</p><ul><li>start with <code>curl</code>;</li><li>if the method is not <code>GET</code>, add <code>-X</code> and the method in capitals;</li><li>for each header, in order, add <code>-H</code> and <code>\'Name: value\'</code> in single quotes;</li><li>if <code>json</code> is present: add <code>-H \'Content-Type: application/json\'</code> unless a Content-Type header was already given (any letter case), then <code>-d</code> and <code>JSON.stringify(json)</code> in single quotes;</li><li>end with the URL in single quotes.</li></ul>',
      starter: `function toCurl(req) {
  return 'curl';
}`,
      solution: `function toCurl(req) {
  const parts = ['curl'];
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET') parts.push('-X', method);
  const headers = req.headers || {};
  for (const name of Object.keys(headers)) parts.push('-H', "'" + name + ': ' + headers[name] + "'");
  if (req.json !== undefined) {
    const hasType = Object.keys(headers).some(n => n.toLowerCase() === 'content-type');
    if (!hasType) parts.push('-H', "'Content-Type: application/json'");
    parts.push('-d', "'" + JSON.stringify(req.json) + "'");
  }
  parts.push("'" + req.url + "'");
  return parts.join(' ');
}`,
      tests: `
        test('plain GET', () => assertEqual(toCurl({ method: 'GET', url: 'https://api.bakery.example/menu' }), "curl 'https://api.bakery.example/menu'"));
        test('GET with a header', () => assertEqual(toCurl({ method: 'get', url: 'http://localhost:3000/me', headers: { Authorization: 'Bearer abc' } }), "curl -H 'Authorization: Bearer abc' 'http://localhost:3000/me'"));
        test('POST JSON', () => assertEqual(toCurl({ method: 'post', url: 'http://localhost:3000/orders', json: { item: 'croissant', qty: 12 } }), "curl -X POST -H 'Content-Type: application/json' -d '{\\"item\\":\\"croissant\\",\\"qty\\":12}' 'http://localhost:3000/orders'"));
        test('existing content type kept', () => assertEqual(toCurl({ method: 'PUT', url: '/x', headers: { 'content-type': 'application/merge-patch+json' }, json: { a: 1 } }), "curl -X PUT -H 'content-type: application/merge-patch+json' -d '{\\"a\\":1}' '/x'"));
        test('DELETE', () => assertEqual(toCurl({ method: 'DELETE', url: '/orders/9' }), "curl -X DELETE '/orders/9'"));
      `,
      hint: 'Collect the parts in an array; check for an existing Content-Type with toLowerCase().'
    },
    {
      kind: 'scenario', type: 'sort', id: 'api-which', title: 'Which tool for the job?',
      instructions: '<p>Pick the most natural tool for each task.</p>',
      buckets: ['curl / HTTPie in the terminal', 'Postman / Bruno collection', 'Automated test in the codebase'],
      items: [
        { text: 'Check right now whether staging returns 200 for /health', bucket: 'curl / HTTPie in the terminal', why: 'A one-off, one-line check.' },
        { text: 'Paste the exact failing request into a bug report', bucket: 'curl / HTTPie in the terminal', why: 'A curl command is the universal, copy-pasteable format.' },
        { text: 'Give the new teammate 30 ready-made requests with a local and a staging environment', bucket: 'Postman / Bruno collection', why: 'Saved requests plus environments.' },
        { text: 'Explore an unfamiliar third-party API by trying its endpoints one by one', bucket: 'Postman / Bruno collection', why: 'Import its OpenAPI file and click through.' },
        { text: 'Make sure POST /orders never again accepts qty as a string', bucket: 'Automated test in the codebase', why: 'A regression must be caught by CI, not by memory.' },
        { text: 'Check on every pull request that the API still matches its OpenAPI contract', bucket: 'Automated test in the codebase', why: 'Runs automatically in CI.' }
      ],
      hint: 'One-off, shared-and-saved, or must-never-break-again?'
    }
  ],
  quiz: [
    { q: 'Which curl flag shows the response headers along with the body?', options: ['-i', '-d', '-X'], answer: 0, explain: '-v shows even more: the request too.' },
    { q: 'In HTTPie, what does qty:=12 send?', options: ['A JSON number 12', 'The string "12"', 'A query parameter'], answer: 0, explain: 'item=croissant sends a string; := sends raw JSON.' },
    { q: 'Why might a request work in curl but fail in the browser?', options: ['The browser enforces CORS and sends cookies and an Origin header', 'curl uses a faster network', 'Browsers cannot send POST'], answer: 0, explain: 'curl never performs CORS checks.' },
    { q: 'What makes Bruno collections easy to review?', options: ['Each request is a plain text file stored in the Git repo', 'They are stored as screenshots', 'They only run in the cloud'], answer: 0, explain: '.bru files diff like code.' },
    { q: 'Where should real API tokens live?', options: ['In a local, ignored environment file or secret store', 'In the shared collection', 'In the bug report'], answer: 0, explain: 'Collections hold variables like {{token}}, not values.' }
  ],
  project: {
    id: 'api-project', title: 'Set up an API workbench for the team',
    kind: 'decision',
    instructions: '<p>The bakery team of five tests the order API by hand, each with their own Postman workspace full of real tokens. Design a shared, safe API workbench: which tool, where requests live, how environments and secrets work, and what moves into automated tests.</p>',
    prompts: [{ label: 'Tool, storage and environments.', rows: 4 }, { label: 'Secrets, and what becomes automated.', rows: 4 }],
    checklist: ['Requests stored in the repo (Bruno or .http files), reviewed in PRs.', 'Environments for local and staging; production read-only or absent.', 'Tokens loaded from an ignored local file or a secret manager.', 'Generate the starting collection from the OpenAPI file.', 'Critical requests promoted to automated API tests in CI.'],
    model: '<p>Use Bruno with an <code>api/</code> folder in the repo, one <code>.bru</code> file per request, generated at first from the OpenAPI spec. Environments <code>local</code> and <code>staging</code> define <code>baseUrl</code>; <code>token</code> comes from a git-ignored <code>.env</code> that each developer fills from the team\'s secret manager. Production has no environment at all; incidents use read-only curl commands from the runbook. Every bug report includes a copy-as-curl command with the token replaced by <code>$TOKEN</code>. The five requests behind past bugs (string quantities, missing pickup time, double submission) become API tests that run in CI.</p>',
    hint: 'Share the requests, never the secrets.'
  }
});

window.LESSONS.push({
  id: 'doctools',
  title: 'Documentation tools: Storybook, JSDoc and TypeDoc, MkDocs and Docusaurus',
  summary: 'The tools that keep documentation close to the code: Storybook for UI components and their states, JSDoc, TSDoc and TypeDoc for API reference, docstrings with Sphinx or mkdocstrings for Python, and MkDocs or Docusaurus for guides and docs sites.',
  sections: [
    { heading: 'The problem', html: `<p>The bakery\'s design system has 40 components. A new developer asks: "Which button do I use for a destructive action, and what does it look like while loading?" The answer lives in someone\'s head or a stale wiki page. Documentation that sits far from the code drifts out of date the day after it is written. Good documentation tools generate as much as possible from the code itself and live in the same repository, so they are reviewed and updated in the same pull request.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Storybook</b> is a workshop for UI components. Each <b>story</b> renders a component in one state (Primary, Disabled, Loading). The <b>Controls</b> panel edits props live, <b>Docs</b> builds a page with a props table, and add-ons check accessibility and interactions. It works with React, Vue, Angular, Svelte and Web Components.</li><li><b>JSDoc</b> comments (<code>/** ... @param ... @returns ... */</code>) describe functions; editors show them on hover. <b>TypeDoc</b> turns TypeScript types and TSDoc comments into a reference website.</li><li><b>Python</b> uses docstrings, read by <code>help()</code>, editors and generators like <b>Sphinx</b> or <b>mkdocstrings</b>.</li><li><b>MkDocs</b> (often with the Material theme) and <b>Docusaurus</b> (React-based, with versioning and blog) turn a folder of Markdown files into a searchable docs site. Starlight (Astro) and VitePress are popular alternatives.</li><li>The <b>README</b> stays the front door: what it is, how to install, how to run, where the rest of the docs live.</li></ul><p>Use the Storybook widget to change a button\'s props and watch the story and its docs update.</p>` },
    { heading: 'Under the hood', html: `<p>A story file is just a module: a default export with metadata (<code>title</code>, <code>component</code>, <code>args</code>) and named exports, one per story. Storybook\'s builder (Vite or webpack) bundles them into a separate app; the manager UI loads each story in an iframe and passes <code>args</code> as props. The props table comes from your code: <b>react-docgen</b> or the TypeScript compiler reads the component\'s prop types and JSDoc comments. TypeDoc works the same way: it runs the TypeScript compiler, walks every exported symbol and its type, and renders HTML. Because both read the real source, the reference cannot drift from the code, only the prose around it can.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Button.tsx
export type ButtonProps = {
  /** Text on the button. */
  label: string;
  /** Visual style. Use "danger" for destructive actions. */
  variant?: 'primary' | 'secondary' | 'danger';
  /** Shows a spinner and blocks clicks. */
  loading?: boolean;
};

// Button.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
const meta: Meta&lt;typeof Button&gt; = { title: 'Forms/Button', component: Button, args: { label: 'Order' } };
export default meta;
export const Primary: StoryObj&lt;typeof Button&gt; = { args: { variant: 'primary' } };
export const Danger:  StoryObj&lt;typeof Button&gt; = { args: { variant: 'danger', label: 'Cancel order' } };
export const Loading: StoryObj&lt;typeof Button&gt; = { args: { loading: true } };

/**
 * Total price of a basket in pence.
 * @param items - Lines in the basket.
 * @param dozenDiscount - Apply 10% off lines of 12 or more.
 * @returns The total in pence, rounded.
 */
export function total(items: Line[], dozenDiscount = true): number { ... }</code></pre>
<pre><code># mkdocs.yml
site_name: Bakery Platform
theme: { name: material }
nav: [ { Home: index.md }, { "Getting started": start.md }, { API: api.md } ]
plugins: [ search, mkdocstrings ]   # pulls Python docstrings into api.md</code></pre>` },
    { heading: 'In real tools', html: `<ul><li><code>npx storybook@latest init</code> adds Storybook to an existing app; <code>storybook build</code> makes a static site, often deployed per pull request (Chromatic adds visual regression tests).</li><li><code>npx typedoc src/index.ts</code> generates an API site; JSDoc alone works for plain JavaScript.</li><li><code>mkdocs serve</code> previews with live reload; <code>mkdocs gh-deploy</code> publishes to GitHub Pages.</li><li><code>npx create-docusaurus@latest</code> creates a docs site with versioned docs and MDX (Markdown with components).</li><li>Python: <code>pydoc</code>, Sphinx with autodoc, or MkDocs with mkdocstrings.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Comments that repeat the code (<code>@param id the id</code>) instead of explaining intent and units.</li><li>Stories that only show the happy state; the tricky states (loading, error, long text, empty) are the useful ones.</li><li>A docs site in a separate repo that nobody updates.</li><li>Hand-written API reference that drifts from the real types.</li><li>No owner: docs pages with no review rule become stale.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Generate reference docs from code (TypeDoc, docgen, mkdocstrings); hand-write guides and explanations.</li><li>Write one story per meaningful state, and use them as test cases too (interaction and visual tests).</li><li>Keep docs in the same repo and update them in the same pull request as the code.</li><li>Document units, edge cases and examples, not the obvious.</li><li>Preview docs and Storybook on every pull request.</li></ul>` }
  ],
  recap: [
    'Storybook shows each component state as a story with live Controls.',
    'JSDoc/TSDoc and TypeDoc turn comments and types into API reference.',
    'MkDocs and Docusaurus build docs sites from Markdown.',
    'Docs live next to the code and change in the same PR.'
  ],
  exercises: [
    {
      id: 'doc-jsdoc', title: 'Read a JSDoc block',
      instructions: '<p>Write <code>parseJsDoc(comment)</code>, a tiny docgen. The comment starts with <code>/**</code> and ends with <code>*/</code>; each inner line starts with optional spaces and <code>*</code>. Return <code>{ description, params, returns }</code>:</p><ul><li><code>description</code>: the text lines before the first tag, trimmed and joined with a space;</li><li><code>params</code>: for each line <code>@param {Type} name - text</code> (the <code>- </code> is optional), an object <code>{ name, type, text }</code>;</li><li><code>returns</code>: for <code>@returns {Type} text</code> (or <code>@return</code>), <code>{ type, text }</code>, otherwise <code>null</code>.</li></ul><p>Ignore blank lines and other tags.</p>',
      starter: `function parseJsDoc(comment) {
  return { description: '', params: [], returns: null };
}`,
      solution: `function parseJsDoc(comment) {
  const lines = comment.replace(/^\\/\\*\\*/, '').replace(/\\*\\/$/, '').split('\\n')
    .map(l => l.replace(/^\\s*\\*?\\s?/, '').trim()).filter(Boolean);
  const desc = [], params = [];
  let returns = null, tagged = false;
  for (const l of lines) {
    if (l.startsWith('@')) tagged = true;
    let m;
    if ((m = l.match(/^@param\\s+\\{([^}]+)\\}\\s+(\\S+)\\s*(?:-\\s*)?(.*)$/))) params.push({ name: m[2], type: m[1], text: m[3] });
    else if ((m = l.match(/^@returns?\\s+\\{([^}]+)\\}\\s*(.*)$/))) returns = { type: m[1], text: m[2] };
    else if (!tagged) desc.push(l);
  }
  return { description: desc.join(' '), params, returns };
}`,
      tests: `
        const c1 = '/**\\n * Total price of a basket in pence.\\n * Rounded to the nearest penny.\\n *\\n * @param {Line[]} items - Lines in the basket.\\n * @param {boolean} dozenDiscount Apply 10% off 12+.\\n * @returns {number} The total in pence.\\n */';
        test('description', () => assertEqual(parseJsDoc(c1).description, 'Total price of a basket in pence. Rounded to the nearest penny.'));
        test('params', () => assertEqual(parseJsDoc(c1).params, [{ name: 'items', type: 'Line[]', text: 'Lines in the basket.' }, { name: 'dozenDiscount', type: 'boolean', text: 'Apply 10% off 12+.' }]));
        test('returns', () => assertEqual(parseJsDoc(c1).returns, { type: 'number', text: 'The total in pence.' }));
        test('no tags', () => assertEqual(parseJsDoc('/** Says hello. */'), { description: 'Says hello.', params: [], returns: null }));
        test('@return and other tags', () => assertEqual(parseJsDoc('/**\\n * Old.\\n * @deprecated Use total().\\n * @return {string} label\\n */'), { description: 'Old.', params: [], returns: { type: 'string', text: 'label' } }));
      `,
      hint: 'Strip the comment markers and leading stars first, then match each line with a regular expression.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'doc-where', title: 'Where does it go?',
      instructions: '<p>The bakery team wants each piece of documentation in the right place.</p>',
      buckets: ['Storybook story', 'Generated API reference (JSDoc / TypeDoc / docstrings)', 'Docs site or README (Markdown guide)'],
      items: [
        { text: 'What the OrderCard looks like with a 60-character product name', bucket: 'Storybook story', why: 'A visual state of a component.' },
        { text: 'The Button\'s loading state, with a spinner', bucket: 'Storybook story', why: 'One story per state.' },
        { text: 'That total() returns pence, not pounds', bucket: 'Generated API reference (JSDoc / TypeDoc / docstrings)', why: 'Units belong in the function\'s doc comment.' },
        { text: 'Every option of the createClient() function, with types', bucket: 'Generated API reference (JSDoc / TypeDoc / docstrings)', why: 'Generated from the types so it cannot drift.' },
        { text: 'How to run the project locally for the first time', bucket: 'Docs site or README (Markdown guide)', why: 'A step-by-step guide.' },
        { text: 'Why the team chose PostgreSQL over MongoDB', bucket: 'Docs site or README (Markdown guide)', why: 'An explanation or decision record, written by hand.' }
      ],
      hint: 'Looks, exact API, or explanation?'
    }
  ],
  quiz: [
    { q: 'What is a Storybook story?', options: ['A component rendered in one specific state, with set args', 'A user story in Jira', 'A long blog post'], answer: 0, explain: 'One export per state.' },
    { q: 'Where does Storybook\'s props table come from?', options: ['The component\'s types and doc comments, read by a docgen tool', 'A table you type by hand', 'Screenshots'], answer: 0, explain: 'react-docgen or the TypeScript compiler.' },
    { q: 'What does TypeDoc generate?', options: ['An API reference site from TypeScript types and TSDoc comments', 'Unit tests', 'A database schema'], answer: 0, explain: 'It runs the compiler and walks exports.' },
    { q: 'MkDocs and Docusaurus build sites from:', options: ['Folders of Markdown files', 'Excel sheets', 'Compiled binaries'], answer: 0, explain: 'Docusaurus also supports MDX.' },
    { q: 'Which doc comment is most useful?', options: ['One that states units and edge cases, like "returns pence; 0 for an empty basket"', 'One that repeats the parameter names', 'No comment at all on public APIs'], answer: 0, explain: 'Explain what the code cannot say.' }
  ],
  project: {
    id: 'doc-project', title: 'A docs plan for the design system',
    kind: 'decision',
    instructions: '<p>The bakery design system (40 React components) and its Python pricing service have only a stale wiki. Plan their documentation: tools, where files live, what is generated versus written, and how it stays up to date.</p>',
    prompts: [{ label: 'Tools and structure.', rows: 4 }, { label: 'Keeping it fresh.', rows: 4 }],
    checklist: ['Storybook with a story per important state, deployed per PR.', 'Props tables generated from types and JSDoc.', 'Python service: docstrings plus mkdocstrings.', 'One docs site (MkDocs or Docusaurus) for guides, in the same repo.', 'PR template asks "docs updated?"; CODEOWNERS on docs.'],
    model: '<p>Storybook in the design-system package: every component has Default, Disabled, Loading, Error and Long-text stories; prop docs come from TypeScript types and JSDoc comments; the built Storybook deploys as a preview on every pull request with an accessibility check. The pricing service documents functions with docstrings that state units and rounding. One MkDocs Material site in <code>docs/</code> holds the getting-started guide, architecture decision records, and an API page assembled by mkdocstrings. CI fails if <code>mkdocs build --strict</code> finds broken links; the PR template asks whether docs changed; the wiki gets a banner pointing to the new site and is archived.</p>',
    hint: 'Generate what you can; review what you write.'
  }
});

window.LESSONS.push({
  id: 'monorepos',
  title: 'Monorepos: pnpm workspaces, Turborepo and Nx',
  summary: 'Keeping several apps and packages in one repository: workspaces and the workspace: protocol, a task graph that builds dependencies first, caching so unchanged packages are never rebuilt, running only what a change affects, and when a monorepo is worth it.',
  sections: [
    { heading: 'The problem', html: `<p>The bakery has a website, an admin app, an API and a shared <code>ui</code> and <code>utils</code> package, each in its own repo. Changing a button means: change <code>ui</code>, publish version 1.4.1, bump it in two apps, open three pull requests, and hope nothing else changed. A <b>monorepo</b> keeps them all in one repository, so one pull request changes the button and both apps that use it, and CI tests them together. The catch: builds get slow unless the tools know what depends on what.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Workspaces</b> (pnpm, npm, Yarn, Bun) let one install link local packages to each other: <code>"@bakery/ui": "workspace:*"</code> means "use the copy in this repo".</li><li>Each package has its own <code>package.json</code> and scripts (<code>build</code>, <code>test</code>, <code>lint</code>).</li><li>A <b>task runner</b> (Turborepo or Nx) reads the dependency graph and builds <code>utils</code>, then <code>ui</code>, then the apps, running independent tasks in parallel.</li><li><b>Caching</b>: each task\'s inputs (source files, dependencies\' outputs, env vars, config) are hashed. If the hash was seen before, the outputs and logs are restored instead of re-running. <b>Remote caching</b> shares that cache between teammates and CI.</li><li><b>Affected</b>: <code>turbo run test --filter=...[origin/main]</code> or <code>nx affected -t test</code> runs tasks only for packages changed since main and the packages that depend on them.</li><li>Nx adds generators, module-boundary lint rules and project graph visualisation; Turborepo stays small and config-light. Python teams use uv workspaces or Pants; Gradle and Bazel do the same for JVM and polyglot repos.</li></ul><p>Watch the cache and the affected graph in the 3D lab.</p>` },
    { heading: 'Under the hood', html: `<p>pnpm keeps one content-addressed store and links packages into each <code>node_modules</code>; a workspace package is just a symlink to its folder, so edits show up immediately. Turborepo builds a <b>task graph</b>: nodes are <code>package#task</code>, edges come from <code>dependsOn: ["^build"]</code> (the <code>^</code> means "the same task in my dependencies first"). For each node it computes a hash of the declared inputs plus the hashes of the tasks it depends on, so a change in <code>utils</code> changes the hash of every task downstream. A cache hit replays the stored logs and restores the <code>outputs</code> folders (like <code>dist/**</code>). If you forget to declare an output or an env var that changes the build, the cache will happily restore the wrong result: correct inputs and outputs are the whole game.</p>` },
    { heading: 'Worked example', html: `<pre><code># pnpm-workspace.yaml
packages: [ "apps/*", "packages/*" ]

# apps/web/package.json
{ "name": "@bakery/web", "dependencies": { "@bakery/ui": "workspace:*", "@bakery/utils": "workspace:*" } }

# turbo.json
{
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**", ".next/**"], "env": ["API_URL"] },
    "test":  { "dependsOn": ["build"] },
    "lint":  {}
  }
}

$ pnpm turbo run build
@bakery/utils:build: cache miss, executing 3f2a…
@bakery/ui:build:    cache miss, executing 9c41…
@bakery/web:build:   cache miss, executing b7e0…
 Tasks: 5 successful, 5 total   Cached: 0 cached   Time: 48.2s

# change one file in packages/ui, then
$ pnpm turbo run build --filter=...[origin/main]
@bakery/utils:build: cache hit, replaying logs 3f2a…
@bakery/ui:build:    cache miss, executing 1d88…
@bakery/web:build:   cache miss, executing 44c2…
@bakery/admin:build: cache miss, executing 0ab3…
 Tasks: 4 successful, 4 total   Cached: 1 cached   Time: 21.7s   (api was not affected)</code></pre>` },
    { heading: 'In real tools', html: `<ul><li><code>pnpm -F @bakery/web add @bakery/ui --workspace</code> adds a local dependency; <code>pnpm -r run build</code> runs in every package.</li><li><code>npx create-turbo@latest</code> or <code>npx create-nx-workspace</code> start a new monorepo; both can be added to an existing one.</li><li><code>nx graph</code> opens the project graph; <code>turbo run build --graph</code> exports the task graph.</li><li>Changesets (<code>pnpm changeset</code>) versions and publishes packages from a monorepo.</li><li>Big companies run giant monorepos with Bazel, Buck2 or Pants; the ideas are the same.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Importing a package you didn\'t declare in <code>package.json</code>; it works by accident locally (hoisting) and breaks in CI or in pnpm\'s strict mode.</li><li>Missing <code>outputs</code> or <code>env</code> in the task config, so the cache restores stale builds.</li><li>Circular dependencies between packages.</li><li>Putting unrelated products with different release cycles in one repo "because Google does".</li><li>Running every test on every change instead of using affected or filters.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Use <code>workspace:*</code> for internal packages and declare every import.</li><li>Declare inputs, outputs and env vars for every cached task; turn on remote cache in CI.</li><li>Run only affected tasks on pull requests and everything on main nightly.</li><li>Enforce boundaries (apps depend on packages, never the reverse) with lint rules or Nx tags.</li><li>Keep one version of each external dependency across the repo (pnpm catalogs, syncpack).</li></ul>` }
  ],
  recap: [
    'Workspaces link local packages with workspace:*.',
    'Turborepo and Nx build a task graph: dependencies first, in parallel.',
    'Caching hashes inputs and restores outputs; declare them correctly.',
    'Affected runs only what a change can break.'
  ],
  exercises: [
    {
      id: 'mono-order', title: 'Build order',
      instructions: '<p>Write <code>buildOrder(pkgs)</code>. <code>pkgs</code> maps a package name to the list of workspace packages it depends on, for example <code>{ web: [\'ui\', \'utils\'], ui: [\'utils\'], utils: [] }</code>. Return all names so that every package comes after its dependencies. When several packages are ready at the same time, take them in alphabetical order. If there is a cycle, throw <code>new Error("Cyclic dependency")</code>.</p>',
      starter: `function buildOrder(pkgs) {
  return Object.keys(pkgs);
}`,
      solution: `function buildOrder(pkgs) {
  const done = new Set(), order = [];
  const names = Object.keys(pkgs).sort();
  while (order.length < names.length) {
    const ready = names.filter(n => !done.has(n) && (pkgs[n] || []).every(d => done.has(d)));
    if (!ready.length) throw new Error("Cyclic dependency");
    const next = ready[0];
    done.add(next); order.push(next);
  }
  return order;
}`,
      tests: `
        test('chain', () => assertEqual(buildOrder({ web: ['ui', 'utils'], ui: ['utils'], utils: [] }), ['utils', 'ui', 'web']));
        test('alphabetical ties', () => assertEqual(buildOrder({ web: ['ui'], admin: ['ui'], api: ['utils'], ui: ['utils'], utils: [] }), ['utils', 'api', 'ui', 'admin', 'web']));
        test('independent', () => assertEqual(buildOrder({ b: [], a: [], c: [] }), ['a', 'b', 'c']));
        test('cycle', () => assertThrows(() => buildOrder({ a: ['b'], b: ['a'] }), 'Cyclic dependency'));
      `,
      hint: 'Repeatedly pick the alphabetically first package whose dependencies are all done.'
    },
    {
      id: 'mono-affected', title: 'What is affected?',
      instructions: '<p>Write <code>affected(pkgs, changed)</code>. <code>pkgs</code> is the same dependency map; <code>changed</code> is a list of packages with changed files. Return, sorted alphabetically, every changed package plus every package that depends on one of them, directly or through others.</p>',
      starter: `function affected(pkgs, changed) {
  return changed;
}`,
      solution: `function affected(pkgs, changed) {
  const out = new Set(changed);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [name, deps] of Object.entries(pkgs)) {
      if (!out.has(name) && deps.some(d => out.has(d))) { out.add(name); grew = true; }
    }
  }
  return [...out].sort();
}`,
      tests: `
        const repo = { web: ['ui', 'utils'], admin: ['ui'], api: ['utils', 'db'], ui: ['utils'], utils: [], db: [], docs: [] };
        test('ui change', () => assertEqual(affected(repo, ['ui']), ['admin', 'ui', 'web']));
        test('utils change', () => assertEqual(affected(repo, ['utils']), ['admin', 'api', 'ui', 'utils', 'web']));
        test('leaf app', () => assertEqual(affected(repo, ['docs']), ['docs']));
        test('two changes', () => assertEqual(affected(repo, ['db', 'admin']), ['admin', 'api', 'db']));
      `,
      hint: 'Keep adding packages whose dependencies include an affected one until nothing new is added.'
    }
  ],
  quiz: [
    { q: 'What does "workspace:*" mean in a dependency?', options: ['Use the package from this repository', 'Use the newest version on npm', 'Use any version at all'], answer: 0, explain: 'pnpm links the local folder.' },
    { q: 'In turbo.json, what does dependsOn: ["^build"] mean?', options: ['Run build in my dependencies first', 'Build in reverse order', 'Skip the build'], answer: 0, explain: 'The caret means upstream packages.' },
    { q: 'When does Turborepo report a cache hit?', options: ['When the hash of a task\'s inputs matches a previous run', 'When the file names are the same', 'Every second run'], answer: 0, explain: 'It then restores outputs and replays logs.' },
    { q: 'Why can a missing "outputs" entry be dangerous?', options: ['A cache hit will not restore the real build files', 'It makes builds faster', 'It deletes the repo'], answer: 0, explain: 'Declare outputs and env vars.' },
    { q: 'What does "nx affected -t test" run?', options: ['Tests for changed projects and the projects that depend on them', 'All tests', 'Only lint'], answer: 0, explain: 'Based on the project graph and Git diff.' }
  ],
  project: {
    id: 'mono-project', title: 'Merge four repos into one',
    kind: 'decision',
    instructions: '<p>The bakery wants to merge web, admin, api and the shared ui and utils repos into a monorepo. CI takes 25 minutes per repo today. Design the layout, the task pipeline, caching and CI rules, and say what stays out of the monorepo.</p>',
    prompts: [{ label: 'Layout and pipeline.', rows: 4 }, { label: 'Caching, CI and what stays out.', rows: 4 }],
    checklist: ['apps/ and packages/ with pnpm workspaces and workspace:*.', 'turbo.json with ^build, outputs and env declared.', 'Remote cache shared by CI and developers.', 'PRs run affected tasks only; main runs all.', 'Boundary rule: packages never import apps.', 'Reasoned exception, e.g. the iOS app stays separate.'],
    model: '<p>Layout: <code>apps/web</code>, <code>apps/admin</code>, <code>apps/api</code>, <code>packages/ui</code>, <code>packages/utils</code>, with pnpm workspaces and <code>workspace:*</code> links; history imported with <code>git subtree</code>. Turborepo tasks: <code>build</code> with <code>dependsOn: ["^build"]</code> and declared outputs (<code>dist/**</code>, <code>.next/**</code>) and env (<code>API_URL</code>); <code>test</code> and <code>lint</code> depend on build. Remote cache on for CI and developers, so a PR that touches only the API restores every frontend build in seconds. PR CI runs <code>--filter=...[origin/main]</code>; main runs everything. An ESLint boundary rule stops packages importing apps. The native mobile apps stay in their own repos because they release through app stores on a different schedule; they consume the API\'s OpenAPI client package published from the monorepo.</p>',
    hint: 'A monorepo is only fast if the graph and the cache are right.'
  }
});

window.LESSONS.push({
  id: 'observability',
  title: 'Error tracking, logging libraries and feature flags',
  summary: 'Knowing what your app does in production: error trackers such as Sentry with releases and source maps, structured logging with pino and structlog, log levels, redaction and correlation ids, and feature flags for safe, gradual rollouts and instant kill switches.',
  sections: [
    { heading: 'The problem', html: `<p>Friday evening, a customer writes: "The checkout button does nothing." On your laptop it works. Without tools you can only guess. With an <b>error tracker</b> you would already have an alert with the stack trace, browser, release and the user\'s last clicks. With <b>structured logs</b> you could search every request for that order id. And with a <b>feature flag</b> around the new checkout, you could switch it off for everyone in one click, without a deploy, while you fix it on Monday.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Error tracking</b> (Sentry, also Rollbar, Bugsnag, Datadog): an SDK installs global handlers, catches unhandled errors and promise rejections, adds context (release, environment, user id, breadcrumbs of recent clicks and requests) and sends an <b>event</b>. Events with the same stack are <b>grouped</b> into one issue with a count, so you see "312 users hit this" instead of 312 emails.</li><li><b>Source maps</b> uploaded at build time let the tracker turn <code>a.js:1:48213</code> back into <code>Checkout.tsx:42</code>. Tag each deploy as a <b>release</b> to see which one introduced an error.</li><li><b>Structured logging</b>: libraries like <b>pino</b> (Node) and <b>structlog</b> (Python) write one JSON object per line with a level, message and fields (<code>orderId</code>, <code>durationMs</code>), instead of free text. Log tools (Grafana Loki, Datadog, CloudWatch) can then filter and count by field.</li><li><b>Levels</b>: debug &lt; info &lt; warn &lt; error. Production usually logs info and above. A <b>child logger</b> adds fields such as a request id to every line it writes.</li><li><b>Feature flags</b> (LaunchDarkly, Unleash, GrowthBook, PostHog, Flagsmith, or a config table; OpenFeature is a vendor-neutral API) decide at runtime whether a code path is on: for everyone, for staff, or for a stable percentage of users.</li></ul><p>Follow an error into Sentry in the workflow, then roll out a flag with the widget.</p>` },
    { heading: 'Under the hood', html: `<p>A percentage rollout must be <b>sticky</b>: the same user must not flip between old and new checkout on every page load. Flag SDKs hash the flag key plus the user id into a number from 0 to 99 and compare it with the rollout percentage. Raising the percentage from 10 to 25 keeps the first 10% in and adds more, because each user\'s bucket never changes. Evaluation usually happens locally inside the SDK from rules it downloaded, so a flag check costs microseconds and keeps working if the flag service is down. On the error side, Sentry computes a <b>fingerprint</b> from the in-app stack frames (after applying source maps) to group events; release health compares crash-free sessions between releases.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Node API with pino, Sentry and a flag
import pino from 'pino';
import * as Sentry from '@sentry/node';
import { flags } from './flags';

Sentry.init({ dsn: process.env.SENTRY_DSN, release: process.env.GIT_SHA, environment: 'production', tracesSampleRate: 0.1 });
const log = pino({ level: 'info', redact: ['req.headers.authorization', '*.password'] });

app.use((req, res, next) =&gt; { req.log = log.child({ requestId: req.headers['x-request-id'] ?? crypto.randomUUID() }); next(); });

app.post('/checkout', async (req, res) =&gt; {
  const useNew = flags.isEnabled('new-checkout', req.user.id);   // 10% of users, sticky
  req.log.info({ orderId: req.body.orderId, useNew }, 'checkout started');
  try {
    const receipt = useNew ? await newCheckout(req.body) : await oldCheckout(req.body);
    res.json(receipt);
  } catch (err) {
    req.log.error({ err, orderId: req.body.orderId }, 'checkout failed');
    Sentry.captureException(err);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

// one log line
{"level":30,"time":1766400000000,"requestId":"9f1c…","orderId":981,"useNew":true,"msg":"checkout started"}</code></pre>
<pre><code># Python with structlog
log = structlog.get_logger().bind(request_id=rid)
log.info("checkout_started", order_id=981, use_new=True)</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Sentry wizards (<code>npx @sentry/wizard</code>) add the SDK and source-map upload to Next.js, Vite, React Native and more; the Vite and webpack plugins upload maps during the production build.</li><li>pino-pretty makes JSON logs readable during development; in production they go to stdout and the platform collects them.</li><li>Python: structlog or the standard <code>logging</code> module with a JSON formatter; Sentry\'s Python SDK hooks into Django, Flask and FastAPI.</li><li>OpenTelemetry ties logs, traces and metrics together with trace ids (light here; deeper in a DevOps course).</li><li>Flag dashboards show who sees what, with audit logs and scheduled rollouts.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Logging passwords, tokens or full card numbers; use redaction.</li><li>No source maps, so every stack trace points into minified code.</li><li>Logging at debug level in production and paying for terabytes of noise.</li><li>Random per-request rollout instead of sticky hashing, so users bounce between versions.</li><li>Never removing old flags: hundreds of dead branches nobody dares to delete.</li><li>Swallowing errors with an empty <code>catch</code>, so the tracker never sees them.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Initialise error tracking first thing, with release and environment set; upload source maps in CI.</li><li>Log JSON with stable field names, a request id on every line, and redaction of secrets.</li><li>Alert on new issues and error-rate spikes, not on every event.</li><li>Wrap risky launches in a flag: staff first, then 1%, 10%, 50%, 100%, watching errors at each step.</li><li>Give every flag an owner and an expiry date; delete it once fully rolled out.</li></ul>` }
  ],
  recap: [
    'Error trackers group crashes into issues with releases, context and breadcrumbs.',
    'Upload source maps so stack traces point to your real code.',
    'Structured JSON logs with levels, child loggers and redaction.',
    'Feature flags hash users into sticky buckets for gradual rollouts and kill switches.'
  ],
  exercises: [
    {
      id: 'obs-flag', title: 'A sticky percentage rollout',
      instructions: '<p>Write <code>isEnabled(flag, userId)</code> for flags shaped <code>{ key, on, percent, allow }</code>. Use the <code>bucket(text)</code> helper given in the starter (a number from 0 to 99). Rules, in order:</p><ol><li>if <code>on</code> is false, return <code>false</code> (kill switch);</li><li>if <code>allow</code> (an optional list) includes the user id, return <code>true</code>;</li><li>otherwise return whether <code>bucket(key + \':\' + userId)</code> is less than <code>percent</code>.</li></ol><p>Then write <code>rollout(flag, users)</code> that returns the ids for which the flag is on.</p>',
      starter: `function bucket(text) {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 1000003;
  return h % 100;
}

function isEnabled(flag, userId) {
  return false;
}

function rollout(flag, users) {
  return [];
}`,
      solution: `function bucket(text) {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 1000003;
  return h % 100;
}

function isEnabled(flag, userId) {
  if (!flag.on) return false;
  if ((flag.allow || []).includes(userId)) return true;
  return bucket(flag.key + ':' + userId) < flag.percent;
}

function rollout(flag, users) {
  return users.filter(u => isEnabled(flag, u));
}`,
      tests: `
        const users = Array.from({ length: 200 }, (_, i) => 'u' + i);
        const f = p => ({ key: 'new-checkout', on: true, percent: p });
        test('0% and 100%', () => { assertEqual(rollout(f(0), users).length, 0); assertEqual(rollout(f(100), users).length, 200); });
        test('kill switch wins', () => assertEqual(isEnabled({ key: 'x', on: false, percent: 100, allow: ['u1'] }, 'u1'), false));
        test('allow list', () => assertEqual(isEnabled({ key: 'new-checkout', on: true, percent: 0, allow: ['staff-7'] }, 'staff-7'), true));
        test('sticky: raising the percent keeps earlier users', () => { const ten = rollout(f(10), users), fifty = rollout(f(50), users); assertEqual(ten.every(u => fifty.includes(u)), true); });
        test('roughly right size', () => { const n = rollout(f(25), users).length; assertEqual(n > 30 && n < 70, true); });
        test('same answer every time', () => assertEqual(isEnabled(f(30), 'u42'), isEnabled(f(30), 'u42')));
      `,
      hint: 'Check the kill switch, then the allow list, then compare the bucket with the percent.'
    },
    {
      id: 'obs-logger', title: 'A tiny structured logger',
      instructions: '<p>Write <code>createLogger({ level, fields })</code> that returns a logger with methods <code>debug</code>, <code>info</code>, <code>warn</code>, <code>error</code> (each takes <code>(msg, extra)</code>) and <code>child(more)</code>. Levels rank debug &lt; info &lt; warn &lt; error; a call below the logger\'s level writes nothing. Each written line is pushed to a shared array <code>logger.lines</code> as an object <code>{ level, msg, ...fields, ...extra }</code>. Any key named <code>password</code> or <code>token</code> has its value replaced by <code>\'[Redacted]\'</code>. <code>child(more)</code> returns a logger with the same level and the same <code>lines</code> array, whose fields are the parent\'s plus <code>more</code>.</p>',
      starter: `function createLogger(opts) {
  return { lines: [] };
}`,
      solution: `function createLogger(opts, shared) {
  const RANK = { debug: 10, info: 20, warn: 30, error: 40 };
  const lines = shared || [];
  const base = opts.fields || {};
  const logger = { lines };
  for (const lvl of Object.keys(RANK)) {
    logger[lvl] = (msg, extra) => {
      if (RANK[lvl] < RANK[opts.level || 'info']) return;
      const line = Object.assign({ level: lvl, msg }, base, extra || {});
      for (const k of Object.keys(line)) if (k === 'password' || k === 'token') line[k] = '[Redacted]';
      lines.push(line);
    };
  }
  logger.child = more => createLogger({ level: opts.level, fields: Object.assign({}, base, more) }, lines);
  return logger;
}`,
      tests: `
        test('writes info and above', () => { const l = createLogger({ level: 'info' }); l.debug('hidden'); l.info('hi'); l.error('boom'); assertEqual(l.lines.map(x => x.level), ['info', 'error']); });
        test('fields and extra', () => { const l = createLogger({ level: 'debug', fields: { service: 'api' } }); l.debug('x', { orderId: 9 }); assertEqual(l.lines[0], { level: 'debug', msg: 'x', service: 'api', orderId: 9 }); });
        test('redaction', () => { const l = createLogger({ level: 'info' }); l.info('login', { user: 'ana', password: 'hunter2', token: 'abc' }); assertEqual(l.lines[0], { level: 'info', msg: 'login', user: 'ana', password: '[Redacted]', token: '[Redacted]' }); });
        test('child shares lines and adds fields', () => { const l = createLogger({ level: 'warn', fields: { service: 'api' } }); const c = l.child({ requestId: 'r1' }); c.info('skip'); c.warn('slow', { ms: 900 }); assertEqual(l.lines, [{ level: 'warn', msg: 'slow', service: 'api', requestId: 'r1', ms: 900 }]); });
      `,
      hint: 'Rank the levels with numbers; child() calls createLogger again with merged fields and the same array.'
    }
  ],
  quiz: [
    { q: 'Why upload source maps to an error tracker?', options: ['To turn minified stack traces back into your original files and lines', 'To make the app faster', 'To hide the code'], answer: 0, explain: 'Usually done by a build plugin in CI.' },
    { q: 'What does an error tracker\'s grouping do?', options: ['Combines events with the same fingerprint into one issue with a count', 'Deletes duplicate errors', 'Groups users by country'], answer: 0, explain: '312 events, one issue.' },
    { q: 'What makes a log "structured"?', options: ['Each line is data (like JSON) with named fields', 'It has a title and chapters', 'It is written in capitals'], answer: 0, explain: 'Then you can filter by orderId.' },
    { q: 'How do flag SDKs keep a percentage rollout sticky?', options: ['They hash the flag key and user id into a fixed bucket', 'They pick randomly on every request', 'They store a cookie for every flag forever'], answer: 0, explain: 'Same user, same bucket.' },
    { q: 'What should happen to a flag once a feature is at 100% and stable?', options: ['Remove the flag and the old code path', 'Keep it forever just in case', 'Rename it'], answer: 0, explain: 'Flags are temporary debt.' }
  ],
  project: {
    id: 'obs-project', title: 'Launch the new checkout safely',
    kind: 'decision',
    instructions: '<p>The bakery is replacing its checkout (React frontend, Node API). Plan the launch: error tracking, logging, the feature flag and its rollout steps, what you watch at each step, and when you would switch it off.</p>',
    prompts: [{ label: 'Instrumentation.', rows: 4 }, { label: 'Rollout plan and kill criteria.', rows: 5 }],
    checklist: ['Sentry in frontend and API with release, environment and source maps.', 'pino JSON logs with requestId and orderId; secrets redacted.', 'Flag new-checkout: staff, 1%, 10%, 50%, 100%, sticky by user id.', 'Watch error rate, checkout success rate and latency per step.', 'Kill criteria written down; flag removed after two stable weeks.'],
    model: '<p>Both apps get Sentry with <code>release = git sha</code>, source maps uploaded by the Vite plugin and the API build, and an alert for any new issue tagged <code>checkout</code>. The API logs JSON with pino: a child logger per request carries <code>requestId</code>, and checkout lines add <code>orderId</code>, <code>useNew</code> and <code>durationMs</code>; authorization headers and card fields are redacted. Flag <code>new-checkout</code> evaluates locally, sticky on user id: staff for two days, then 1%, 10%, 50% and 100% over two weeks, each step only if the new path\'s error rate and checkout success match the old one (compared with <code>useNew</code> in logs). Kill criteria: success rate drops by 2 points, or any new payment error affecting 5+ users; turning the flag off takes effect within seconds. Two weeks after 100%, the flag and old checkout are deleted.</p>',
    hint: 'Decide what "bad" looks like before you start the rollout.'
  }
});

window.LESSONS.push({
  id: 'utilitylibs',
  title: 'Everyday libraries: dates, utilities, ids, i18n and charts',
  summary: 'The small libraries almost every project uses: date-fns, Day.js and the new Temporal API for dates and time zones, Lodash and the native methods that replaced most of it, uuid and crypto.randomUUID, i18n with Intl and i18next, and drawing data with Chart.js, D3 and Three.js.',
  sections: [
    { heading: 'The problem', html: `<p>"Pickup tomorrow at 9" sounds simple until the clocks change overnight, the customer is in another time zone, the Polish site needs "2 rogaliki" but "5 rogalików", and the manager wants a chart of sales by hour. Each of these has a well-tested library, and some are now built into the language. Knowing which to reach for, and when the platform already does it, saves days of subtle bugs and kilobytes of bundle.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Dates</b>: the old <code>Date</code> is a single instant with awkward, mutable methods. <b>date-fns</b> gives small, tree-shakable functions (<code>addDays</code>, <code>format</code>); <b>Day.js</b> is a tiny Moment-style API (Moment itself is in maintenance mode). <b>Temporal</b>, the new built-in API, separates <code>Instant</code>, <code>PlainDate</code> and <code>ZonedDateTime</code>, so "tomorrow at 9 in London" is exact even across a clock change. It is shipping in browsers now; use a polyfill where it is missing. Python has <code>datetime</code> with <code>zoneinfo</code>.</li><li><b>Utilities</b>: Lodash still offers <code>debounce</code>, <code>throttle</code>, <code>cloneDeep</code> and <code>get</code>, but many helpers are now native: <code>structuredClone</code>, <code>Object.groupBy</code>, <code>Array.prototype.toSorted</code>, <code>?.</code> and <code>??</code>. Import single functions (<code>lodash-es/debounce</code>) to keep bundles small.</li><li><b>Ids</b>: <code>crypto.randomUUID()</code> is built in; the <b>uuid</b> package adds v7 (time-ordered, good for database keys); <b>nanoid</b> makes short URL-friendly ids.</li><li><b>i18n</b>: the built-in <b>Intl</b> APIs format numbers, currencies, dates, lists and plural rules for any locale. <b>i18next</b>, react-i18next, FormatJS and vue-i18n load translation files and pick the right plural form.</li><li><b>Charts and graphics</b>: <b>Chart.js</b> for standard charts from a config object; <b>D3</b> for custom visualisations from scales, axes and shapes; <b>Three.js</b> for 3D in WebGL (the labs in this course use it). Recharts, ECharts and Plotly are other common choices.</li></ul>` },
    { heading: 'Under the hood', html: `<p>A time zone is not an offset. Europe/London is +00:00 in winter and +01:00 in summer, and the switch happens at 01:00 on the last Sunday of March. The IANA time zone database, built into every browser and OS, records those rules for every zone and every year. "Add 1 day" to 09:00 on Saturday 28 March 2026 in London should give 09:00 on Sunday; "add 24 hours" gives 10:00, because that day is only 23 hours long. Temporal\'s <code>ZonedDateTime.add({ days: 1 })</code> does the first; adding milliseconds to a <code>Date</code> does the second. A D3 <b>scale</b> is the same idea in charts: a function from data space (0 to 1,200 sales) to pixel space (300 to 0 px, flipped because SVG y grows downwards), with <code>invert</code> going back for mouse positions.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Dates
import { addDays, format } from 'date-fns';
format(addDays(new Date(2026, 2, 28, 9), 1), 'EEE d MMM HH:mm');   // "Sun 29 Mar 09:00" in local time

const pickup = Temporal.ZonedDateTime.from('2026-03-28T09:00[Europe/London]').add({ days: 1 });
pickup.toString();   // "2026-03-29T09:00:00+01:00[Europe/London]"

// Utilities: native first
const byCategory = Object.groupBy(products, p =&gt; p.category);
const copy = structuredClone(order);
import debounce from 'lodash-es/debounce';
const search = debounce(q =&gt; fetchMenu(q), 250);

// Ids
const id = crypto.randomUUID();                 // "3b241101-e2bb-4255-8caf-4136c566a962"

// i18n
new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' }).format(12.5);   // "12,50 zł"
new Intl.PluralRules('pl').select(5);           // "many"
i18next.t('items', { count: 5 });               // "5 rogalików" from pl/translation.json

// Charts
new Chart(canvas, { type: 'bar', data: { labels: hours, datasets: [{ label: 'Sales', data: sales }] } });
const y = d3.scaleLinear().domain([0, 1200]).range([300, 0]);
y(600);   // 150 (pixels)</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>bundlephobia.com and the bundler\'s analyser show what each library costs before you add it.</li><li>You-Dont-Need-Lodash-Underscore lists native replacements; ESLint plugins can flag them.</li><li>Temporal polyfill: <code>@js-temporal/polyfill</code> or <code>temporal-polyfill</code>.</li><li>i18next with <code>i18next-parser</code> extracts keys from code; translators edit JSON files or a platform like Crowdin or Lokalise.</li><li>Observable notebooks are a quick place to learn D3.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Storing local times without a zone, then showing them to users in another zone.</li><li>Adding <code>24 * 60 * 60 * 1000</code> ms for "one day" across a clock change.</li><li>Importing all of Lodash (about 70 KB) for one function.</li><li>Building sentences by joining strings (<code>count + " item" + (count &gt; 1 ? "s" : "")</code>), which breaks in most languages.</li><li>Using <code>Math.random()</code> for ids that must be unique or secret.</li><li>Reaching for D3 when a standard bar chart from Chart.js would do.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Store instants in UTC (ISO strings) and the user\'s time zone separately; format at the edge.</li><li>Prefer platform APIs (Intl, structuredClone, randomUUID, Temporal) before adding a package.</li><li>Check size, maintenance and types before adding a utility library (more in the next chapter).</li><li>Use whole-message translation keys with plural support, never concatenated fragments.</li><li>Pick chart tools by need: Chart.js for standard, D3 for custom, Three.js for 3D.</li></ul>` }
  ],
  recap: [
    'Temporal and date-fns handle dates; time zones are rules, not offsets.',
    'Many Lodash helpers are native now; import single functions when you need them.',
    'crypto.randomUUID for ids; uuid v7 for sortable keys.',
    'Intl and i18next handle plurals and formats per locale; Chart.js, D3 and Three.js draw data.'
  ],
  exercises: [
    {
      id: 'util-scale', title: 'A linear scale, like D3',
      instructions: '<p>Write <code>scaleLinear(domain, range)</code> where both are two-number arrays. It returns a function <code>s(x)</code> that maps <code>domain[0]</code> to <code>range[0]</code> and <code>domain[1]</code> to <code>range[1]</code> in a straight line (values outside the domain extend the line). Add <code>s.invert(y)</code> that maps back from range to domain, and <code>s.ticks(n)</code> that returns <code>n + 1</code> evenly spaced values from <code>domain[0]</code> to <code>domain[1]</code>.</p>',
      starter: `function scaleLinear(domain, range) {
  const s = x => x;
  return s;
}`,
      solution: `function scaleLinear(domain, range) {
  const [d0, d1] = domain, [r0, r1] = range;
  const s = x => r0 + (x - d0) * (r1 - r0) / (d1 - d0);
  s.invert = y => d0 + (y - r0) * (d1 - d0) / (r1 - r0);
  s.ticks = n => Array.from({ length: n + 1 }, (_, i) => d0 + (d1 - d0) * i / n);
  return s;
}`,
      tests: `
        const y = scaleLinear([0, 1200], [300, 0]);
        test('maps ends', () => { assertEqual(y(0), 300); assertEqual(y(1200), 0); });
        test('middle', () => assertEqual(y(600), 150));
        test('outside the domain', () => assertEqual(y(1500), -75));
        test('invert', () => assertEqual(y.invert(75), 900));
        test('ticks', () => assertEqual(scaleLinear([0, 1000], [0, 1]).ticks(4), [0, 250, 500, 750, 1000]));
      `,
      hint: 'Find how far x is through the domain, then go the same fraction through the range.'
    },
    {
      id: 'util-plural', title: 'Plurals with Intl.PluralRules',
      instructions: '<p>Write <code>makeT(messages, locale)</code> returning <code>t(key, vars)</code>. <code>messages[key]</code> is either a string or an object of plural forms such as <code>{ one, few, many, other }</code>. If it is an object, pick the form named by <code>new Intl.PluralRules(locale).select(vars.count)</code>, falling back to <code>other</code>. Then replace every <code>{name}</code> in the text with <code>vars[name]</code>; <code>{count}</code> is formatted with <code>new Intl.NumberFormat(locale).format</code>. A missing key returns the key itself.</p>',
      starter: `function makeT(messages, locale) {
  return (key, vars) => key;
}`,
      solution: `function makeT(messages, locale) {
  const rules = new Intl.PluralRules(locale), nf = new Intl.NumberFormat(locale);
  return (key, vars = {}) => {
    let m = messages[key];
    if (m === undefined) return key;
    if (typeof m === 'object') m = m[rules.select(vars.count)] ?? m.other;
    return m.replace(/\\{(\\w+)\\}/g, (_, name) => name === 'count' ? nf.format(vars.count) : String(vars[name]));
  };
}`,
      tests: `
        const en = makeT({ items: { one: '{count} croissant', other: '{count} croissants' }, hi: 'Hello, {name}!' }, 'en');
        const pl = makeT({ items: { one: '{count} rogalik', few: '{count} rogaliki', many: '{count} rogalików', other: '{count} rogalika' } }, 'pl');
        test('English', () => { assertEqual(en('items', { count: 1 }), '1 croissant'); assertEqual(en('items', { count: 12 }), '12 croissants'); });
        test('English thousands', () => assertEqual(en('items', { count: 1200 }), '1,200 croissants'));
        test('Polish', () => { assertEqual(pl('items', { count: 1 }), '1 rogalik'); assertEqual(pl('items', { count: 2 }), '2 rogaliki'); assertEqual(pl('items', { count: 5 }), '5 rogalików'); assertEqual(pl('items', { count: 22 }), '22 rogaliki'); });
        test('plain string', () => assertEqual(en('hi', { name: 'Ana' }), 'Hello, Ana!'));
        test('missing key', () => assertEqual(en('nope'), 'nope'));
      `,
      hint: 'Let Intl.PluralRules choose the form; never write the plural logic yourself.'
    }
  ],
  quiz: [
    { q: 'Adding 24 hours to 09:00 the day before the clocks go forward in London gives:', options: ['10:00 the next day', '09:00 the next day', '08:00 the next day'], answer: 0, explain: 'That day has 23 hours; "add 1 day" in Temporal keeps 09:00.' },
    { q: 'Which built-in replaces most uses of Lodash cloneDeep?', options: ['structuredClone', 'JSON.parse only', 'Object.freeze'], answer: 0, explain: 'It handles Dates, Maps and cycles too.' },
    { q: 'What is the simplest way to make a random UUID in modern JavaScript?', options: ['crypto.randomUUID()', 'Math.random().toString()', 'Date.now()'], answer: 0, explain: 'uuid v7 if you need time order.' },
    { q: 'Why not build plurals with count > 1 ? "s" : ""?', options: ['Many languages have several plural forms with different rules', 'It is slower', 'It only works in Python'], answer: 0, explain: 'Polish: one, few, many.' },
    { q: 'What does a D3 linear scale do?', options: ['Maps values from a data domain to a pixel range', 'Draws a bar chart by itself', 'Fetches data'], answer: 0, explain: 'And invert maps pixels back.' }
  ],
  project: {
    id: 'util-project', title: 'Go international',
    kind: 'decision',
    instructions: '<p>The bakery opens in Warsaw. Its React app shows pickup times, prices, item counts and an hourly sales chart, and currently uses Moment.js and all of Lodash. Plan the libraries and the rules for dates, money, translations and charts.</p>',
    prompts: [{ label: 'Libraries to keep, add and remove.', rows: 4 }, { label: 'Rules for dates, money and text.', rows: 4 }],
    checklist: ['Replace Moment with Temporal (polyfill) or date-fns-tz.', 'Store pickup as an instant plus the shop\'s time zone.', 'Intl.NumberFormat for PLN and GBP; never hand-formatted.', 'i18next with plural forms; no concatenated strings.', 'Lodash: only single imports, or native replacements.', 'Chart.js for the sales chart with locale-aware labels.'],
    model: '<p>Moment goes; dates use Temporal with a polyfill for older browsers (date-fns-tz is the fallback). Pickup times are stored as an ISO instant plus the shop\'s zone (<code>Europe/Warsaw</code>) and always shown in the shop\'s zone with the zone name. Prices use <code>Intl.NumberFormat(locale, { style: \'currency\', currency })</code>. Text moves to i18next JSON files per locale with full-sentence keys and plural forms; a lint rule blocks string concatenation in JSX. Lodash is replaced by native methods except <code>debounce</code>, imported alone from <code>lodash-es</code>; bundle size drops by about 90 KB. The sales chart stays on Chart.js with Intl-formatted axis labels; D3 is not needed for a bar chart.</p>',
    hint: 'Platform first, then the smallest library that does the job.'
  }
});

window.LESSONS.push({
  id: 'aiassist',
  title: 'AI coding assistants used well, plus Docker Compose for local development',
  summary: 'Working with AI coding assistants in the editor, chat and agent modes: giving them context, reviewing what they write, catching invented packages and APIs, keeping secrets and licences safe; then running a database and other services locally with Docker Compose (light; depth in the DevOps course).',
  sections: [
    { heading: 'The problem', html: `<p>AI assistants can write a component or a migration in seconds, and they can also confidently import a package that does not exist, call an API from an old version, or delete a failing test to make CI green. Meanwhile, the new teammate spends a day installing PostgreSQL and Redis by hand to run the API locally. This lesson covers two everyday multipliers: using AI tools so they speed you up without lowering quality, and starting the app\'s services with one command.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Modes</b>: inline completion (GitHub Copilot, Tab in Grok Build, which was called Cursor until November 2026), chat about the code you select, and <b>agents</b> (Claude Code, Codex, Copilot agent mode, Grok Build) that read files, run commands and propose multi-file changes for you to review.</li><li><b>Context is everything</b>: point the assistant at the relevant files, the error message, the versions in <code>package.json</code>, and project rules (a <code>AGENTS.md</code>, <code>CLAUDE.md</code> or <code>.github/copilot-instructions.md</code> file).</li><li><b>Review like a pull request</b>: run the tests, read the diff, check every new dependency exists and is the one you meant, and check APIs against the current docs.</li><li><b>Safety</b>: don\'t paste secrets or customer data; check your company\'s policy and the tool\'s data settings; watch licences of copied code.</li><li><b>Docker Compose</b> describes the services your app needs in one <code>compose.yaml</code>: images, ports, environment, volumes and dependencies. <code>docker compose up</code> starts them all; <code>down</code> stops them. Your app can run in a container too, or on your machine against the containerised database.</li></ul><p>Review an AI-written change in the widget, then fix a Compose start-up race in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p>An assistant predicts likely code from its training data and the context you give it. It has no built-in knowledge of your private code, and its knowledge of libraries stops at a training date, so new APIs may be missing and removed ones may appear. Agents add tools (read file, run tests, search) and loop until a goal looks met, which is why the goal must include "and the tests pass" and why you still review the result. Compose, for its part, creates a private network where each service is reachable by its name (<code>db:5432</code>), starts containers in dependency order, and can wait for a <b>healthcheck</b> before starting a dependent service: <code>depends_on</code> alone only waits for the container to start, not for PostgreSQL to accept connections.</p>` },
    { heading: 'Worked example', html: `<pre><code># A good request to an agent
"In apps/api, add rate limiting to POST /orders: 10 requests per minute per user.
Use the express-rate-limit package already in package.json (v7). Follow the middleware
pattern in src/middleware/auth.ts. Add tests next to the existing ones and run
pnpm test --filter api. Don't change other routes."

# compose.yaml
services:
  db:
    image: postgres:17
    environment: { POSTGRES_PASSWORD: dev, POSTGRES_DB: bakery }
    ports: ["5432:5432"]
    volumes: [ "pgdata:/var/lib/postgresql/data" ]
    healthcheck: { test: ["CMD-SHELL", "pg_isready -U postgres"], interval: 2s, retries: 10 }
  redis:
    image: redis:7
  api:
    build: ./apps/api
    environment: { DATABASE_URL: "postgres://postgres:dev@db:5432/bakery", REDIS_URL: "redis://redis:6379" }
    ports: ["3000:3000"]
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_started }
volumes: { pgdata: {} }

$ docker compose up -d      # start everything in the background
$ docker compose logs -f api
$ docker compose down       # stop (add -v to delete the database volume)</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Editors: VS Code with Copilot, Grok Build, JetBrains AI Assistant; terminal agents such as Claude Code.</li><li>Project rule files tell assistants your conventions, commands and no-go areas.</li><li>Dev Containers (<code>.devcontainer/</code>) and GitHub Codespaces build the whole environment from config, often with Compose.</li><li>Docker Desktop, OrbStack, Colima or Podman run containers on a laptop.</li><li>Testcontainers starts throwaway databases from tests.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Accepting a large AI diff without running it or reading it.</li><li>Installing a package an assistant invented: attackers register such names ("slopsquatting").</li><li>Letting an agent "fix" CI by skipping or deleting tests.</li><li>Pasting production secrets or customer data into a chat.</li><li><code>depends_on</code> without a healthcheck, so the API crashes on start because the database is not ready yet.</li><li>Losing data with <code>docker compose down -v</code>, or committing real passwords in <code>compose.yaml</code>.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Give precise goals, the right files, versions and the definition of done (tests pass).</li><li>Work in small steps on a branch; review every diff as if a new teammate wrote it.</li><li>Verify every new dependency on the registry and every API in the current docs.</li><li>Keep project rules and commands in a rules file so every session starts informed.</li><li>One <code>compose.yaml</code> for local services, with healthchecks, named volumes and dev-only credentials; real secrets never in the file.</li></ul>` }
  ],
  recap: [
    'Assistants complete, chat and act as agents; context and clear goals matter most.',
    'Review AI output like any pull request: run it, read it, verify packages and APIs.',
    'Never paste secrets; never let an agent delete tests to go green.',
    'Docker Compose starts local services with one command; use healthchecks for readiness.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'choice', id: 'ai-review', title: 'The confident suggestion',
      instructions: '<p>You ask an assistant to add date-range filtering to the orders page. It writes good-looking code that starts with <code>import { rangeFilter } from \'react-query-date-helpers\'</code> and tells you to run <code>npm install react-query-date-helpers</code>. Your project has never used that package. What do you do?</p>',
      options: [
        { text: 'Check the package on the npm registry (owner, downloads, age, repository) before installing; if it is missing or dubious, ask for a version using date-fns, which the project already has.', why: 'Assistants invent plausible package names, and attackers register them. Verifying first, and preferring existing dependencies, is the safe habit.' },
        { text: 'Install it; the assistant seemed sure.', why: 'Confidence is not evidence. A made-up name can be a malicious package that runs a postinstall script on your machine.' },
        { text: 'Install it, and if the tests pass, ship it.', why: 'A malicious package can pass your tests while stealing tokens.' },
        { text: 'Stop using AI tools entirely.', why: 'Overreaction: the fix is a review habit, not abandoning a useful tool.' }
      ],
      answer: 0,
      hint: 'Would you install a package a stranger suggested in a chat?'
    },
    {
      id: 'ai-compose', title: 'Compose variable substitution',
      instructions: '<p>Compose replaces variables in <code>compose.yaml</code> from the environment. Write <code>interpolate(text, env)</code> supporting:</p><ul><li><code>$' + '{NAME}</code>: the value of <code>env.NAME</code>, or an empty string if it is not set;</li><li><code>$' + '{NAME:-default}</code>: the value, or <code>default</code> if it is unset or empty;</li><li><code>$' + '{NAME:?message}</code>: the value, or throw <code>new Error(\'NAME: \' + message)</code> if it is unset or empty;</li><li><code>$$</code>: a literal <code>$</code>.</li></ul>',
      starter: `function interpolate(text, env) {
  return text;
}`,
      solution: `function interpolate(text, env) {
  return text.replace(/\\$\\$|\\$\\{(\\w+)(?:(:-|:\\?)([^}]*))?\\}/g, (all, name, op, arg) => {
    if (all === '$$') return '$';
    const v = env[name];
    const empty = v === undefined || v === '';
    if (op === ':-') return empty ? arg : v;
    if (op === ':?') { if (empty) throw new Error(name + ': ' + arg); return v; }
    return v === undefined ? '' : v;
  });
}`,
      tests: `
        const env = { PG_PASSWORD: 'dev', PORT: '', TAG: '17' };
        test('plain', () => assertEqual(interpolate('postgres:\${TAG}', env), 'postgres:17'));
        test('unset is empty', () => assertEqual(interpolate('[\${NOPE}]', env), '[]'));
        test('default', () => { assertEqual(interpolate('\${PORT:-3000}:3000', env), '3000:3000'); assertEqual(interpolate('\${TAG:-16}', env), '17'); });
        test('required', () => assertThrows(() => interpolate('\${API_KEY:?set it in .env}', env), 'API_KEY: set it in .env'));
        test('required and set', () => assertEqual(interpolate('\${PG_PASSWORD:?missing}', env), 'dev'));
        test('dollar escape', () => assertEqual(interpolate('price $$5', env), 'price $5'));
      `,
      hint: 'One regular expression with an alternative for $$, then decide by the operator.'
    }
  ],
  quiz: [
    { q: 'What most improves an AI assistant\'s answer?', options: ['Precise context: the files, versions, error and definition of done', 'Asking it to be smarter', 'A longer chat history about other topics'], answer: 0, explain: 'Rule files help every session.' },
    { q: 'An assistant suggests installing a package you have never heard of. First step?', options: ['Check it exists and is trustworthy on the registry', 'Install it immediately', 'Delete package.json'], answer: 0, explain: 'Invented names get registered by attackers.' },
    { q: 'An agent made CI green by marking two tests as skipped. Accept?', options: ['No: find and fix the real cause', 'Yes, green is green', 'Yes, if it was quick'], answer: 0, explain: 'Same rule as for humans.' },
    { q: 'In Compose, how does the api container reach the database?', options: ['By the service name, e.g. db:5432', 'Only through localhost', 'It cannot'], answer: 0, explain: 'Compose creates a network with DNS names.' },
    { q: 'Why add a healthcheck and condition: service_healthy?', options: ['So the API starts only when the database accepts connections', 'To make images smaller', 'To publish ports'], answer: 0, explain: 'depends_on alone only waits for the container to start.' }
  ],
  project: {
    id: 'ai-project', title: 'Team rules for AI and local setup',
    kind: 'decision',
    instructions: '<p>Write the bakery team\'s one-page guide: how to use AI assistants on the codebase (what is allowed, what context to give, how to review) and how a new developer gets the API running locally on day one.</p>',
    prompts: [{ label: 'AI assistant rules.', rows: 5 }, { label: 'Day-one local setup.', rows: 4 }],
    checklist: ['Approved tools and data settings; no secrets or customer data in prompts.', 'A repo rules file with commands, conventions and no-go areas.', 'AI changes go through normal PR review with tests.', 'Every new dependency verified on the registry.', 'compose.yaml with db and redis, healthchecks, dev-only passwords.', 'One command to start, one to seed, one to reset.'],
    model: '<p><b>AI</b>: approved tools are the company Copilot and Claude Code licences with training on our code switched off. Never paste secrets, tokens or customer data. The repo has a <code>CLAUDE.md</code> and <code>.github/copilot-instructions.md</code> listing the stack and versions, <code>pnpm</code> commands, folder conventions and rules (no new dependency without a note in the PR; never skip tests). AI-written code goes through the same PR review; the author must have run it and must be able to explain every line. <b>Local setup</b>: install Node via the version manager and Docker Desktop, then <code>docker compose up -d</code> starts PostgreSQL 17 (with healthcheck and a named volume) and Redis; <code>pnpm db:seed</code> loads demo data; <code>pnpm dev</code> runs the apps against them. <code>docker compose down -v</code> resets the database. Credentials in <code>compose.yaml</code> are dev-only; anything real comes from a git-ignored <code>.env</code>.</p>',
    hint: 'Same quality bar for AI and humans; one command to a working app.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Which curl flag sends a request body?', options: ['-d', '-i', '-L'], answer: 0, explain: '-i shows headers; -L follows redirects.' },
  { q: 'Storybook\'s Controls panel lets you:', options: ['Change a component\'s props live and see the story update', 'Deploy to production', 'Edit the database'], answer: 0, explain: 'Args become props.' },
  { q: 'A Turborepo cache hit means:', options: ['The task\'s input hash matched, so outputs and logs were restored', 'The task failed', 'The cache was cleared'], answer: 0, explain: 'Declare outputs correctly.' },
  { q: 'A feature flag at 10% should be sticky so that:', options: ['Each user consistently sees the same version', 'Flags never change', 'Only 10 users ever see it'], answer: 0, explain: 'Hash of flag key and user id.' },
  { q: 'Compose\'s depends_on without a healthcheck waits for:', options: ['The container to start, not for the service to be ready', 'The service to be fully ready', 'Nothing at all'], answer: 0, explain: 'Use condition: service_healthy.' }
);

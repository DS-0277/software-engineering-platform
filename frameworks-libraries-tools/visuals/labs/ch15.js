// Chapter 15 · labs: one request under each rendering mode in 3D, next build in a terminal, RSC / server action / Nuxt workflows,
// and a picture of where deployed code runs
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'hosting', file: 'ch15-hosting-map.jpg', title: 'Where a deployed web app runs',
    alt: 'A wooden table with a painted world map. Top left, a workshop labelled "BUILD" where a carpenter packs a crate labelled "build output" with compartments "static files", "functions" and "edge code". Paths lead out of the crate. One goes to many small wooden kiosks across the map labelled "CDN (static + cached HTML)", each holding a box tagged "app-3f9a1c.js immutable". One goes to a row of lockers in the middle labelled "SERVERLESS FUNCTIONS (SSR, API)", where one locker holds a sleepy figure with a sign "cold start". One goes to small watchtowers on the map\'s edges labelled "EDGE (redirects, auth checks)". Bottom left, a cabin with a chimney labelled "CONTAINER / SERVER (WebSockets)", a barrel labelled "Postgres" and a locked safe labelled "SECRETS (env vars)". In front, a flag about a preview deploy for each pull request and a lever labelled "rollback". On the right, a notice board labelled "NEXT_PUBLIC_ only (browser side)".',
    caption: 'One build becomes several things: files copied to CDN kiosks everywhere, functions that wake up per request (sometimes slowly: a cold start), tiny edge programs near users, and sometimes a long-running server next to the database. Secrets stay on the server side; only public variables reach the browser.' });

  /* --------------------------------------------------------------- 3D: one request, five rendering modes */
  FW3D.labs.push({
    id: 'render-modes', lesson: 'rendermodes', kicker: '3D lab · where and when is the HTML made?', title: 'One product page, five ways to render it',
    brief: 'A shopper on a phone opens /products/42. Follow the request under CSR, SSR, SSG and ISR, and watch the timing strip. Then see what a hydration mismatch does.',
    stats: ['Mode', 'Now at', 'Time'],
    stations: [
      { id: 'phone', name: 'PHONE', sub: 'browser', color: C.persimmon, model: 'phone', x: -12, z: 0 },
      { id: 'cdn', name: 'CDN EDGE', sub: 'cached files', color: C.teal, model: 'cloud', x: -5, z: -4 },
      { id: 'server', name: 'SERVER', sub: 'renders React', color: C.plum, model: 'server', x: 2, z: 0 },
      { id: 'db', name: 'DATABASE', sub: 'products', color: C.lake, model: 'drum', x: 9, z: 0 },
      { id: 'build', name: 'BUILD (CI)', sub: 'next build', color: C.mustard, model: 'press', x: 2, z: -7 },
      { id: 'js', name: 'JS BUNDLE', sub: 'hydration', color: C.moss, model: 'package', x: -5, z: 5 }
    ],
    tracks: [['phone', 'cdn'], ['cdn', 'server'], ['server', 'db'], ['build', 'cdn'], ['build', 'db'], ['phone', 'js'], ['phone', 'server']],
    code: [
      { f: 'app/products/[id]/page.tsx' },
      { id: 'k1', t: 'export const revalidate = 300;                      // ISR: refresh at most every 5 min' },
      { id: 'k2', t: 'export default async function Page({ params }) {' },
      { id: 'k3', t: '  const p = await db.product((await params).id);' },
      { id: 'k4', t: '  return <ProductView product={p} renderedAt={new Date().toLocaleTimeString()} />;' },
      { id: 'k5', t: '}' },
      { id: 'k6', t: "'use client' … useEffect(() => fetch('/api/products/42'))   // CSR version" }
    ],
    scenarios: [
      { key: 'csr', label: 'CSR', tone: 'warn', item: 'CSR', steps: [
        { at: 'cdn', pk: 'req', tag: '0 ms', result: '0 ms', title: 'An empty shell', text: 'The CDN returns index.html with <div id="root"></div>. The screen is blank.' },
        { at: 'js', pk: 'req', tag: '600 ms', result: '600 ms', title: 'Download and run the bundle', text: '250 KB of JavaScript on a mid-range phone: download, parse, execute.', lines: ['k6'] },
        { at: 'server', pk: 'req', tag: 'fetch', result: '900 ms', title: 'Then fetch the data', text: 'Only now does the app ask the API for product 42.' },
        { at: 'db', pk: 'res', tag: 'query', result: '1000 ms', title: 'Database query', text: 'The API reads the product.' },
        { at: 'phone', pk: 'warn', tag: 'content 1.2 s', result: '1.2 s', title: 'Content after 1.2 s', text: 'Fine for a dashboard behind a login, slow for a shop page, and crawlers may see an empty page.',
          pop: { kind: 'warn', t: 'Slow first content', p: 'With CSR nothing useful appears until the bundle has run and the data has arrived. For public pages, render HTML on the server or at build time.' } }
      ] },
      { key: 'ssr', label: 'SSR', tone: 'ok', item: 'SSR', steps: [
        { at: 'cdn', pk: 'req', tag: 'pass through', result: '0 ms', title: 'Not cached', text: 'The response depends on the request, so the CDN forwards it.' },
        { at: 'server', pk: 'req', tag: 'render', result: '50 ms', title: 'Render on every request', text: 'The server runs the page component.', lines: ['k2', 'k3'] },
        { at: 'db', pk: 'res', tag: 'query', result: '150 ms', title: 'Fresh data', text: 'The current price and stock, every time.' },
        { at: 'phone', pk: 'res', tag: 'HTML 350 ms', result: '350 ms', title: 'Content at 350 ms', text: 'Full HTML arrives and is visible at once.', lines: ['k4'] },
        { at: 'js', pk: 'res', tag: 'hydrate', result: '900 ms', title: 'Interactive after hydration', text: 'The client bundle hydrates the page; the "Add to cart" button works from now on. Cost: a server render for every visit.' }
      ] },
      { key: 'ssg', label: 'SSG', tone: 'ok', item: 'SSG', steps: [
        { at: 'build', pk: 'req', tag: 'at build', result: 'build', title: 'Rendered at build time', text: 'During next build, the page is rendered once with the data of that moment.' },
        { at: 'db', pk: 'res', tag: 'query once', result: 'build', title: 'One query per deploy', text: 'The database is read only during the build.' },
        { at: 'cdn', pk: 'res', tag: 'stored', result: 'build', title: 'HTML copied to the CDN', text: 'Static files near every user.' },
        { at: 'phone', pk: 'res', tag: 'HTML 80 ms', result: '80 ms', title: 'Content at 80 ms', text: 'The fastest and cheapest mode. But the price is as old as the last deploy.' }
      ] },
      { key: 'isr', label: 'ISR', tone: 'ok', item: 'ISR (revalidate 300)', steps: [
        { at: 'cdn', pk: 'res', tag: 'STALE hit', result: '80 ms', title: 'Serve the cached page', text: 'The cached HTML is 7 minutes old, older than 300 s. It is still sent immediately.', lines: ['k1'] },
        { at: 'phone', pk: 'res', tag: 'content 80 ms', result: '80 ms', title: 'This visitor gets it fast', text: 'Stale-while-revalidate: speed first.' },
        { at: 'server', pk: 'req', tag: 'background', result: 'bg', title: 'Re-render in the background', text: 'The server renders a fresh version once, for the next visitors.', lines: ['k2', 'k3'] },
        { at: 'db', pk: 'res', tag: 'query', result: 'bg', title: 'Fresh data', text: 'The new price is read.' },
        { at: 'cdn', pk: 'res', tag: 'replaced', result: 'next: fresh', title: 'Cache updated', text: 'The next visitor gets the fresh page at CDN speed. revalidatePath can also trigger this instantly after an edit.' }
      ] },
      { key: 'mismatch', label: 'Hydration mismatch', tone: 'bad', item: 'SSR + Date in render', bad: ['k4'], steps: [
        { at: 'server', pk: 'req', tag: '10:00:01', result: '50 ms', title: 'The server renders a time', text: 'renderedAt is "10:00:01" in the server\'s timezone.', lines: ['k4'] },
        { at: 'phone', pk: 'res', tag: 'HTML', result: '350 ms', title: 'HTML shows 10:00:01', text: 'Looks fine.' },
        { at: 'js', pk: 'warn', tag: '11:00:02', result: '900 ms', title: 'The client renders again', text: 'Hydration runs the same component in the browser: a second later, in the user\'s timezone: "11:00:02".' },
        { at: 'phone', pk: 'stuck', tag: 'mismatch', result: 'error', title: 'The markup does not match',
          text: 'React reports a hydration error and re-renders that part on the client, throwing away server HTML.',
          pop: { kind: 'red', t: 'Flow broken: hydration mismatch', p: 'Server and client produced different output (time, Math.random, window checks, locale). Keep render deterministic: pass the time as data from the server, or render it in a client effect after hydration (or suppressHydrationWarning for one element).', fix: 'ssr', fixStep: 0 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- terminal: create-next-app and next build */
  FWTERM.labs.push({
    id: 'next-build-term', lesson: 'nextrouting', kicker: 'Terminal lab · Next.js from create to build', title: 'Create an app, add routes, read the build report',
    brief: 'Create a Next.js app, add a dynamic product route, build it and read the route table: ○ static, ● pre-rendered with params, ƒ dynamic. One route turns dynamic by accident.',
    window: 'zsh — ~/code', prompt: '~/code $', intro: ['Try: npx create-next-app@latest shop'],
    init: function () { return { created: false, product: false, dev: false, built: false, dynamicBug: false, fixed: false }; },
    commands: [
      { re: /^npx create-next-app(?:@latest)? shop(?: .*)?$/, help: 'npx create-next-app@latest shop', run: function (s) { s.created = true; return '✔ Would you like to use TypeScript? … Yes\n✔ Would you like to use ESLint? … Yes\n✔ Would you like to use Tailwind CSS? … Yes\n✔ Would you like your code inside a `src/` directory? … No\n✔ Would you like to use App Router? (recommended) … Yes\n✔ Would you like to use Turbopack? … Yes\nCreating a new Next.js app in ~/code/shop.\n\nInstalling dependencies: react, react-dom, next\nadded 312 packages in 14s\nSuccess! Created shop at ~/code/shop'; } },
      { re: /^cd shop$/, help: 'cd shop', run: function (s) { return s.created ? '' : { out: 'cd: no such file or directory: shop', err: true }; } },
      { re: /^ls(?: app)?$/, help: 'ls app', run: function (s) { if (!s.created) return 'shop/  (after create-next-app)'; return 'favicon.ico  globals.css  layout.tsx  page.tsx' + (s.product ? '  products/' : ''); } },
      { re: /^add product route$/, help: 'add product route   (creates app/products/[id]/page.tsx with generateStaticParams)', run: function (s) { if (!s.created) return { out: 'No app yet.', err: true }; s.product = true; return "CREATE app/products/[id]/page.tsx\n\nexport async function generateStaticParams() {\n  return [{ id: '1' }, { id: '2' }, { id: '3' }];\n}\nexport default async function Page({ params }) { … }\n\nEDIT app/layout.tsx  (the header now shows the signed-in user's name)\n  const session = (await cookies()).get('session');"; } },
      { re: /^npm run dev$|^next dev$/, help: 'npm run dev', run: function (s) { if (!s.created) return { out: 'npm error: no package.json', err: true }; s.dev = true; return '   ▲ Next.js (Turbopack)\n   - Local:        http://localhost:3000\n\n ✓ Ready in 812ms\n ○ Compiling / ...\n ✓ Compiled / in 1.1s\n GET / 200 in 1180ms' + (s.product ? '\n ○ Compiling /products/[id] ...\n GET /products/1 200 in 640ms' : ''); } },
      { re: /^npm run build$|^next build$/, help: 'npm run build', run: function (s) {
        if (!s.created) return { out: 'npm error: no package.json', err: true };
        s.built = true;
        var head = '   ▲ Next.js\n   Creating an optimized production build ...\n ✓ Compiled successfully\n ✓ Linting and checking validity of types\n ✓ Generating static pages\n\nRoute (app)                       Size     First Load JS\n';
        if (!s.product) return head + '┌ ○ /                             5.2 kB        107 kB\n└ ○ /_not-found                     980 B        102 kB\n\n○  (Static)   prerendered as static content';
        if (!s.fixed) { s.dynamicBug = true; return { out: head + '┌ ƒ /                             5.2 kB        107 kB\n├ ƒ /_not-found                     980 B        102 kB\n└ ƒ /products/[id]                  1.4 kB        103 kB\n\nƒ  (Dynamic)  server-rendered on demand\n\n⚠ Every route is dynamic: app/layout.tsx calls cookies(), which opts the whole tree into per-request rendering.\n  generateStaticParams for /products/[id] had no effect.', err: true }; }
        return head + '┌ ○ /                             5.2 kB        107 kB\n├ ○ /_not-found                     980 B        102 kB\n├ ● /products/[id]                  1.4 kB        103 kB\n├   ├ /products/1\n├   ├ /products/2\n├   └ /products/3\n└ ƒ /account                        1.1 kB        103 kB\n\n○  (Static)   prerendered as static content\n●  (SSG)      prerendered as static HTML (uses generateStaticParams)\nƒ  (Dynamic)  server-rendered on demand';
      } },
      { re: /^fix layout$/, help: 'fix layout   (moves the user name into a client <UserMenu/> that fetches /api/me, and adds app/account for per-user pages)', run: function (s) { s.fixed = true; return "EDIT app/layout.tsx\n- const session = (await cookies()).get('session');\n- <Header user={await getUser(session)} />\n+ <Header>  <UserMenu />  </Header>        // 'use client', fetches /api/me after load\nCREATE app/account/page.tsx                 // reads cookies(): dynamic on purpose\nCREATE app/api/me/route.ts"; } },
      { re: /^npm start$|^next start$/, help: 'npm start', run: function (s) { return s.built ? '   ▲ Next.js\n   - Local: http://localhost:3000\n ✓ Ready in 210ms' : { out: 'Error: Could not find a production build. Run "next build" first.', err: true }; } }
    ],
    missions: [
      { text: 'Create the app and run the dev server', done: function (s) { return s.created && s.dev; } },
      { text: 'Add the product route', done: function (s) { return s.product; } },
      { text: 'Build and spot why every route became ƒ dynamic', done: function (s) { return s.dynamicBug; } },
      { text: 'Fix the layout and rebuild with static product pages', done: function (s) { return s.fixed && s.built && s.dynamicBug; } }
    ],
    solution: ['npx create-next-app@latest shop', 'cd shop', 'npm run dev', 'add product route', 'npm run build', 'fix layout', 'npm run build'],
    panel: function (s) {
      return '<h5>Routes</h5><div class="files"><span class="' + (s.created ? 'stg' : '') + '">/</span>' + (s.product ? '<span class="' + (s.fixed ? 'stg' : 'bad') + '">/products/[id] ' + (s.fixed ? '● SSG' : 'ƒ dynamic') + '</span>' : '') + (s.fixed ? '<span class="stg">/account ƒ</span>' : '') + '</div>' +
        '<h5>Layout</h5><div class="files"><span class="' + (s.product && !s.fixed ? 'bad' : s.fixed ? 'stg' : '') + '">' + (s.fixed ? 'no cookies() in layout' : s.product ? 'cookies() in root layout' : '–') + '</span></div>';
    }
  });

  /* --------------------------------------------------------------- workflow: the RSC payload */
  FWFLOW.labs.push({
    id: 'rsc-payload', lesson: 'nextserver', kicker: 'Workflow · server and client components', title: 'From a server component tree to a page in the browser',
    brief: 'Follow /products/42: server components run and disappear, client components travel as references, and only their code is downloaded.',
    w: 940, h: 340,
    nodes: [
      { id: 'page', x: 20, y: 30, w: 200, h: 64, label: 'Page (server)', sub: 'await db.product(42)', color: '#7a4a8c' },
      { id: 'db', x: 20, y: 230, w: 200, h: 64, label: 'Database', sub: 'direct access', color: '#3f7fb3', shape: 'drum' },
      { id: 'md', x: 260, y: 230, w: 190, h: 64, label: 'marked (server)', sub: 'Markdown → HTML', color: '#8a7560' },
      { id: 'payload', x: 270, y: 30, w: 200, h: 64, label: 'RSC payload', sub: 'elements + refs', color: '#d99a12', shape: 'doc' },
      { id: 'html', x: 520, y: 30, w: 170, h: 64, label: 'HTML', sub: 'first load', color: '#17807a', shape: 'doc' },
      { id: 'browser', x: 730, y: 30, w: 190, h: 64, label: 'Browser', sub: 'React', color: '#d9622b' },
      { id: 'client', x: 730, y: 230, w: 190, h: 64, label: 'AddToCart.js', sub: "'use client' chunk", color: '#5f8a2e', shape: 'pill' }
    ],
    edges: [{ from: 'page', to: 'db' }, { from: 'page', to: 'md' }, { from: 'page', to: 'payload' }, { from: 'payload', to: 'html' }, { from: 'html', to: 'browser' }, { from: 'browser', to: 'client', dashed: true, label: 'load ref' }],
    steps: [
      { title: 'The page runs on the server', text: 'Page is an async server component. It awaits the database directly: no API route, secrets never leave the server.', on: ['page', 'db'], go: [['page', 'db']] },
      { title: 'Heavy libraries stay behind', text: 'The Markdown parser formats the description on the server. Its 40 KB never reach the phone.', on: ['page', 'md'], go: [['page', 'md']] },
      { title: 'Render to a payload', text: 'Server components are resolved into plain elements. <AddToCart productId="42" price={48}/> is a client component, so it becomes a reference: module id + export + props.', on: ['page', 'payload'], go: [['page', 'payload']] },
      { title: 'HTML for the first load', text: 'The payload is also turned into HTML (and inlined), so the product is visible before any JavaScript runs.', on: ['payload', 'html', 'browser'], go: [['payload', 'html'], ['html', 'browser']] },
      { title: 'Load only client code', text: 'The browser downloads the chunk for AddToCart (and React), not the page, not marked, not the DB client.', on: ['browser', 'client'], go: [['browser', 'client']] },
      { title: 'Hydrate the islands of interactivity', text: 'React hydrates AddToCart with its props from the payload. On later navigations only a new payload is fetched; shared layouts stay.', on: ['browser', 'client'] }
    ]
  });

  /* --------------------------------------------------------------- workflow: a server action round trip */
  FWFLOW.labs.push({
    id: 'server-action-flow', lesson: 'nextactions', kicker: 'Workflow · one form, one round trip', title: 'Publishing a post with a server action',
    brief: 'Step through a submission: pending state, the action\'s own checks, the write, revalidation and the fresh UI in the same response. Then the same form without JavaScript.',
    w: 940, h: 340,
    nodes: [
      { id: 'form', x: 20, y: 30, w: 190, h: 64, label: '<form action>', sub: 'useActionState', color: '#d9622b' },
      { id: 'post', x: 260, y: 30, w: 180, h: 64, label: 'POST /posts/new', sub: 'action id + FormData', color: '#3f7fb3', shape: 'pill' },
      { id: 'auth', x: 490, y: 30, w: 180, h: 64, label: 'Auth + Zod', sub: 'inside the action', color: '#7a4a8c' },
      { id: 'db', x: 730, y: 30, w: 190, h: 64, label: 'Database', sub: 'insert post', color: '#17807a', shape: 'drum' },
      { id: 'reval', x: 730, y: 230, w: 190, h: 64, label: "revalidatePath('/posts')", sub: 'cache marked stale', color: '#d99a12' },
      { id: 'resp', x: 380, y: 230, w: 240, h: 64, label: 'Response', sub: 'result + fresh RSC payload', color: '#5f8a2e', shape: 'doc' },
      { id: 'err', x: 20, y: 230, w: 190, h: 64, label: 'fieldErrors', sub: 'shown by the field', color: '#b0453f', shape: 'pill' }
    ],
    edges: [{ from: 'form', to: 'post' }, { from: 'post', to: 'auth' }, { from: 'auth', to: 'db' }, { from: 'db', to: 'reval' }, { from: 'reval', to: 'resp' }, { from: 'resp', to: 'form' }, { from: 'auth', to: 'err', dashed: true }],
    steps: [
      { title: 'Submit', text: 'The user presses Publish. useActionState sets isPending, the button shows "Saving…".', on: ['form'] },
      { title: 'A normal POST', text: 'React posts to the current URL with the action\'s id and the form fields. Without JavaScript the browser does the same with a plain form POST.', on: ['form', 'post'], go: [['form', 'post']] },
      { title: 'The action checks everything', text: 'It reads the session (no user → error), parses FormData with Zod, and checks permissions. Anyone could have sent this request.', on: ['post', 'auth'], go: [['post', 'auth']] },
      { title: 'Invalid? Return field errors', text: 'A 2-character title returns { fieldErrors: { title: [...] } }; the form shows them next to the inputs and nothing is written.', on: ['auth', 'err'], go: [['auth', 'err']], bad: ['err'] },
      { title: 'Valid: write', text: 'The post is inserted.', on: ['auth', 'db'], go: [['auth', 'db']] },
      { title: 'Revalidate', text: 'revalidatePath(\'/posts\') marks the cached list as stale.', on: ['db', 'reval'], go: [['db', 'reval']] },
      { title: 'Fresh UI in the same response', text: 'Because the current route was revalidated, the response carries a new RSC payload: the list already includes the post. No extra fetch, no manual refresh.', on: ['reval', 'resp', 'form'], go: [['reval', 'resp'], ['resp', 'form']] }
    ]
  });

  /* --------------------------------------------------------------- workflow: Nuxt SSR + payload */
  FWFLOW.labs.push({
    id: 'nuxt-ssr-flow', lesson: 'nuxt', kicker: 'Workflow · Nuxt and Nitro', title: 'A Nuxt page load, from request to hydrated page',
    brief: 'Follow GET /products/42 through Nitro, the Vue SSR renderer, the payload and hydration, and see why the data is fetched only once.',
    w: 940, h: 340,
    nodes: [
      { id: 'req', x: 20, y: 30, w: 170, h: 64, label: 'GET /products/42', sub: 'browser', color: '#3f7fb3', shape: 'pill' },
      { id: 'nitro', x: 230, y: 30, w: 180, h: 64, label: 'Nitro server', sub: 'routeRules: swr 600', color: '#7a4a8c' },
      { id: 'page', x: 460, y: 30, w: 200, h: 64, label: 'pages/products/[id].vue', sub: 'useFetch(...)', color: '#5f8a2e' },
      { id: 'api', x: 720, y: 30, w: 200, h: 64, label: 'server/api/products/[id]', sub: 'in-process call', color: '#d9622b' },
      { id: 'db', x: 720, y: 230, w: 200, h: 64, label: 'Database', sub: '', color: '#17807a', shape: 'drum' },
      { id: 'html', x: 400, y: 230, w: 260, h: 64, label: 'HTML + window.__NUXT__', sub: 'rendered page + payload', color: '#d99a12', shape: 'doc' },
      { id: 'hyd', x: 20, y: 230, w: 220, h: 64, label: 'Hydration', sub: 'useFetch reads payload', color: '#b5562a' }
    ],
    edges: [{ from: 'req', to: 'nitro' }, { from: 'nitro', to: 'page' }, { from: 'page', to: 'api' }, { from: 'api', to: 'db' }, { from: 'page', to: 'html' }, { from: 'html', to: 'hyd' }],
    steps: [
      { title: 'Nitro receives the request', text: 'routeRules say /products/** uses swr: 600, so a cached render may be served; on a miss, Nitro renders.', on: ['req', 'nitro'], go: [['req', 'nitro']] },
      { title: 'The page runs on the server', text: 'Vue runs the page\'s setup. useFetch(\'/api/products/42\') registers a request with a key.', on: ['nitro', 'page'], go: [['nitro', 'page']] },
      { title: 'No HTTP hop for its own API', text: 'Nitro calls the server/api handler directly in the same process, which reads the database.', on: ['page', 'api', 'db'], go: [['page', 'api'], ['api', 'db']] },
      { title: 'Render + payload', text: 'Vue renders HTML with the product, and the result of useFetch is serialised into window.__NUXT__.', on: ['page', 'html'], go: [['page', 'html']] },
      { title: 'Hydrate without refetching', text: 'In the browser the same useFetch finds its key in the payload and returns the data immediately. One database query in total.', on: ['html', 'hyd'], go: [['html', 'hyd']] }
    ]
  });
})();

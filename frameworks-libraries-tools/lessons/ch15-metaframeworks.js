// Frameworks, Libraries & Tools · Chapter 15 · Meta-frameworks: Next.js, Nuxt, SvelteKit, Astro and hosting
// Meta-frameworks need a server and a build, so exercises rebuild their key mechanisms in plain JavaScript.
var META_NOTE = '<p class="muted">Next.js, Nuxt, SvelteKit and Astro need a Node server and a build step, so they cannot run inside this page. The exercises rebuild their core mechanisms (file routing, client boundaries, caching, islands) in plain JavaScript, and the labs show the real commands and output.</p>';

window.LESSONS.push({
  id: 'rendermodes',
  title: 'Rendering modes: CSR, SSR, SSG, ISR and streaming',
  summary: 'Where and when HTML is produced: in the browser, on every request, at build time, or at build time with background refresh; hydration, streaming, and how to choose per page.',
  sections: [
    { heading: 'The problem', html: `<p>A plain React or Vue single-page app sends an almost empty HTML file and a large JavaScript bundle. On a slow phone the user stares at a blank screen until the bundle downloads, runs and fetches data, and search engines and link previews may see nothing. Meta-frameworks fix this by producing HTML before it reaches the browser, but there are several ways to do that, each with different cost and freshness.</p>${META_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>CSR</b> (client-side rendering): the server sends a shell; the browser builds the page. Good for dashboards behind a login.</li><li><b>SSR</b> (server-side rendering): the server renders HTML <i>on every request</i>, with fresh, per-user data. Slower first byte, higher server cost.</li><li><b>SSG</b> (static site generation): HTML is rendered <i>at build time</i> and served from a CDN. Fastest and cheapest; data is as old as the last build.</li><li><b>ISR</b> (incremental static regeneration) / stale-while-revalidate: static pages that the server re-renders in the background after a time limit or when told to (on-demand revalidation).</li><li><b>Hydration</b>: after HTML arrives, the framework runs the components in the browser and attaches event handlers, making the page interactive.</li><li><b>Streaming</b>: the server sends HTML in chunks: the shell first, slow parts later (React Suspense boundaries), so users see something quickly.</li><li>Modern frameworks choose <b>per route</b>: marketing pages SSG, product pages ISR, account pages SSR, an editor CSR.</li></ul><p>Watch one request under each mode in the 3D lab, and compare the timelines in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Server rendering calls the same component code on the server to produce a string (React's <code>renderToReadableStream</code>, Vue's <code>renderToString</code>). The data used is serialised into the page (a JSON payload) so the client does not fetch it again. During hydration the client renders the same tree and expects to produce the same markup; if it differs (a <code>Date.now()</code>, <code>Math.random()</code>, or <code>window</code> check in render) you get a <b>hydration mismatch</b> warning and the framework may throw away the server HTML. With streaming, the server flushes HTML up to the first unresolved Suspense boundary with a fallback, then sends the rest as inline <code>&lt;template&gt;</code> chunks plus a tiny script that swaps them into place.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Next.js App Router: one decision per route
// app/(marketing)/page.tsx       → static at build time (SSG), no dynamic APIs used
export default function Home() { return &lt;Hero /&gt;; }

// app/products/[id]/page.tsx     → static, refreshed every 5 minutes (ISR)
export const revalidate = 300;
export default async function Product({ params }) {
  const { id } = await params;
  const p = await db.product(id);
  return &lt;ProductView product={p} /&gt;;
}

// app/account/page.tsx           → per request (SSR): reads cookies
import { cookies } from 'next/headers';
export default async function Account() {
  const session = (await cookies()).get('session');
  return &lt;Orders user={await getUser(session)} /&gt;;
}

// streaming: show the page now, reviews when ready
&lt;Suspense fallback={&lt;ReviewsSkeleton /&gt;}&gt;&lt;Reviews id={id} /&gt;&lt;/Suspense&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>Next.js decides static versus dynamic per route automatically (using cookies, headers or uncached fetches makes a route dynamic) and shows ○ static / ƒ dynamic in its build output. Nuxt uses <code>routeRules</code> (<code>{ '/blog/**': { isr: 3600 } }</code>). SvelteKit uses <code>export const prerender = true</code> and <code>ssr = false</code> per route. Astro is static by default with opt-in server rendering per page. Gatsby popularised SSG; Remix (now React Router framework mode) is SSR-first.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>SSR for everything, paying server cost for pages that never change.</li><li>Caching personalised SSR pages at a CDN, so one user's page is shown to another.</li><li>Non-deterministic values in render, causing hydration mismatches.</li><li>Assuming SSR makes pages interactive sooner; hydration still needs the JavaScript.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Default to static; add freshness with ISR; use SSR only for per-request data.</li><li>Stream slow sections behind Suspense boundaries.</li><li>Keep render deterministic; read browser-only values in effects.</li><li>Never cache responses that depend on cookies unless the cache key includes them.</li></ol>` }
  ],
  recap: [
    'CSR renders in the browser; SSR on each request; SSG at build time; ISR at build time with background refresh.',
    'Hydration attaches interactivity to server HTML.',
    'Mismatches come from non-deterministic render output.',
    'Streaming sends the shell first and slow parts later.',
    'Choose the mode per route.'
  ],
  exercises: [
    {
      id: 'rm-isr', title: 'An ISR page cache',
      instructions: '<p>Write <code>createIsr({ render, revalidate, now })</code>. <code>render(path)</code> returns a Promise of HTML. Return <code>{ get(path), revalidatePath(path) }</code> where <code>get</code> returns a Promise of <code>{ html, status }</code>:</p><ul><li>No cached page: render, store, status <code>\'MISS\'</code>.</li><li>Cached and younger than <code>revalidate</code> seconds (use <code>now()</code> in seconds): status <code>\'HIT\'</code>.</li><li>Cached but older (or marked by <code>revalidatePath</code>): return the old HTML at once with status <code>\'STALE\'</code> and start <b>one</b> background re-render (not two if called again while it runs) that replaces the cache when done.</li></ul>',
      starter: `function createIsr({ render, revalidate, now }) {
  return {
    async get(path) { return { html: await render(path), status: 'MISS' }; },
    revalidatePath(path) {}
  };
}

let t = 0, version = 1;
const isr = createIsr({ render: async p => '<h1>' + p + ' v' + version + '</h1>', revalidate: 60, now: () => t });
isr.get('/products/1').then(r => console.log(r));`,
      solution: `function createIsr({ render, revalidate, now }) {
  const pages = new Map();   // path -> { html, at, stale, rendering }
  function regenerate(path, entry) {
    if (entry.rendering) return entry.rendering;
    entry.rendering = render(path).then(html => { entry.html = html; entry.at = now(); entry.stale = false; entry.rendering = null; });
    return entry.rendering;
  }
  return {
    async get(path) {
      let e = pages.get(path);
      if (!e) {
        e = { html: await render(path), at: now(), stale: false, rendering: null };
        pages.set(path, e);
        return { html: e.html, status: 'MISS' };
      }
      if (!e.stale && now() - e.at < revalidate) return { html: e.html, status: 'HIT' };
      const html = e.html;
      regenerate(path, e);
      return { html, status: 'STALE' };
    },
    revalidatePath(path) { const e = pages.get(path); if (e) e.stale = true; }
  };
}

let t = 0, version = 1;
const isr = createIsr({ render: async p => '<h1>' + p + ' v' + version + '</h1>', revalidate: 60, now: () => t });
isr.get('/products/1').then(r => console.log(r));`,
      tests: `
        const tick = () => new Promise(r => setTimeout(r, 0));
        test('miss then hit', async () => { let t = 0; const c = createIsr({ render: async p => p + '1', revalidate: 60, now: () => t }); assertEqual((await c.get('/a')).status, 'MISS'); t = 30; assertEqual(await c.get('/a'), { html: '/a1', status: 'HIT' }); });
        test('stale serves old html and regenerates in background', async () => { let t = 0, v = 1; const c = createIsr({ render: async () => 'v' + v, revalidate: 60, now: () => t }); await c.get('/p'); v = 2; t = 100; assertEqual(await c.get('/p'), { html: 'v1', status: 'STALE' }); await tick(); await tick(); assertEqual(await c.get('/p'), { html: 'v2', status: 'HIT' }); });
        test('only one background render', async () => { let t = 0, n = 0; const c = createIsr({ render: async () => 'v' + (++n), revalidate: 10, now: () => t }); await c.get('/x'); t = 50; await c.get('/x'); await c.get('/x'); await c.get('/x'); await tick(); await tick(); assertEqual(n, 2); });
        test('revalidatePath marks stale', async () => { let t = 0, v = 1; const c = createIsr({ render: async () => 'v' + v, revalidate: 1e6, now: () => t }); await c.get('/b'); v = 2; c.revalidatePath('/b'); assertEqual((await c.get('/b')).status, 'STALE'); await tick(); await tick(); assertEqual((await c.get('/b')).html, 'v2'); });
      `,
      hint: 'Keep { html, at, stale, rendering } per path; a stale get returns the old html and starts regenerate() only if rendering is null.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'rm-pick', title: 'Pick a rendering mode per page',
      instructions: '<p>An online furniture shop. Choose the cheapest mode that is fresh enough.</p>',
      buckets: ['SSG', 'ISR', 'SSR', 'CSR'],
      items: [
        { text: 'About us and the returns policy', bucket: 'SSG', why: 'Changes only with a deploy.' },
        { text: 'Product pages (prices change a few times a day)', bucket: 'ISR', why: 'Static speed, refreshed in the background or on demand.' },
        { text: '"My orders" page', bucket: 'SSR', why: 'Per-user and must be current.' },
        { text: 'The room planner editor behind login', bucket: 'CSR', why: 'Highly interactive, not indexed.' },
        { text: 'Blog articles', bucket: 'SSG', why: 'Rebuild or revalidate on publish.' },
        { text: 'Search results for ?q=oak+table', bucket: 'SSR', why: 'Depends on the query.' }
      ],
      hint: 'How often does it change, and is it different per user?'
    }
  ],
  quiz: [
    { q: 'SSG produces HTML:', options: ['At build time', 'On every request', 'In the browser'], answer: 0, explain: 'Served from a CDN.' },
    { q: 'Hydration is:', options: ['Running components in the browser to attach interactivity to server HTML', 'Compressing HTML', 'Caching'], answer: 0, explain: 'Same tree, event handlers attached.' },
    { q: 'A hydration mismatch is typically caused by:', options: ['Render output that differs between server and client, like Date.now()', 'Too much CSS', 'Slow network'], answer: 0, explain: 'Keep render deterministic.' },
    { q: 'ISR serves:', options: ['Cached static HTML, re-rendered in the background after a time or on demand', 'Only SSR pages', 'Nothing until rebuilt'], answer: 0, explain: 'Stale-while-revalidate for pages.' },
    { q: 'Streaming SSR helps because:', options: ['The shell is sent before slow data is ready', 'It removes JavaScript', 'It caches forever'], answer: 0, explain: 'Suspense boundaries flush later.' }
  ],
  project: {
    id: 'rm-project', title: 'Rendering plan for a news site',
    kind: 'decision',
    instructions: '<p>A news site has: a home page with top stories (changes every few minutes), article pages (mostly unchanged after publishing, but corrections happen), live-blog pages during events (new entries every 30 seconds), a logged-in "saved articles" page, and a comment section under each article.</p>',
    prompts: [{ label: 'Mode per page and why.', rows: 5 }, { label: 'Freshness triggers and caching risks.', rows: 3 }],
    checklist: ['Home: ISR with short revalidate (60 s).', 'Articles: SSG/ISR + on-demand revalidation when edited.', 'Live blog: SSR or ISR shell + client polling/SSE for entries.', 'Saved articles: SSR or CSR, never CDN-cached.', 'Comments: client-side (streamed or CSR island).'],
    model: '<p>Home: ISR, revalidate 60 s, plus on-demand revalidation when an editor pins a story. Articles: static at publish, <code>revalidatePath</code> from the CMS webhook on corrections. Live blog: static shell with ISR every 30 s, plus an SSE stream for new entries on the client. Saved articles: SSR with <code>Cache-Control: private</code> (or CSR). Comments: a client component loaded after the article (or streamed behind Suspense) so the article stays cacheable.</p>',
    hint: 'Static by default, add freshness, keep personal data out of shared caches.'
  }
});

window.LESSONS.push({
  id: 'nextrouting',
  title: 'Next.js App Router: files, layouts and route segments',
  summary: 'How the app/ folder becomes URLs: page, layout, loading, error and not-found files, dynamic and catch-all segments, route groups, route handlers, and navigation with Link.',
  sections: [
    { heading: 'The problem', html: `<p>In a React SPA you wire routes, layouts, loading spinners and error boundaries by hand. Next.js turns the folder structure into the route tree and gives each folder special files for layouts, loading states and errors, so the structure of the code matches the structure of the site.</p>${META_NOTE}` },
    { heading: 'How it works', html: `<ul><li>Each folder under <code>app/</code> is a URL segment. A <code>page.tsx</code> makes it a route; without one, the folder only groups.</li><li><code>layout.tsx</code> wraps the pages below it and <b>persists</b> across navigation (state kept, not re-rendered). The root layout contains <code>&lt;html&gt;</code> and <code>&lt;body&gt;</code>.</li><li><code>loading.tsx</code> becomes an automatic Suspense fallback; <code>error.tsx</code> an error boundary (a client component); <code>not-found.tsx</code> shows for <code>notFound()</code>.</li><li>Dynamic segments: <code>[id]</code>; catch-all <code>[...slug]</code>; optional catch-all <code>[[...slug]]</code>. Pages receive <code>params</code> (a Promise in recent versions) and <code>searchParams</code>.</li><li><b>Route groups</b> <code>(marketing)</code> organise folders and layouts without adding a URL segment. Private folders <code>_components</code> are ignored.</li><li><code>route.ts</code> exports <code>GET</code>, <code>POST</code>… for API endpoints (route handlers).</li><li><code>&lt;Link href&gt;</code> navigates client-side and prefetches; <code>useRouter()</code>, <code>usePathname()</code>, <code>useSearchParams()</code> in client components; <code>redirect()</code> on the server.</li><li>Advanced: parallel routes (<code>@modal</code>), intercepting routes (<code>(.)photo</code>), and a request-level interceptor file for redirects and auth checks (called <code>middleware.ts</code>, renamed <code>proxy.ts</code> in Next.js 16).</li></ul><p>Build a folder tree in the widget and run <code>next build</code> in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p>At build time Next.js scans <code>app/</code> and generates a route manifest. For a request it matches the URL to a chain of segments and composes, from outermost to innermost: layout → template → error boundary → loading (Suspense) → not-found boundary → page. On client navigation, layouts that are shared between the old and new URL are kept; only the changed segments are fetched (as an RSC payload) and re-rendered. That is why layouts keep state and why <code>Link</code> navigation feels instant with prefetching.</p>` },
    { heading: 'Worked example', html: `<pre><code>app/
├─ layout.tsx                  // &lt;html&gt;&lt;body&gt;&lt;Header/&gt;{children}&lt;/body&gt;&lt;/html&gt;
├─ page.tsx                    // /
├─ (marketing)/
│  ├─ layout.tsx               // marketing chrome
│  └─ pricing/page.tsx         // /pricing
├─ shop/
│  ├─ layout.tsx               // filters sidebar, persists
│  ├─ loading.tsx              // skeleton while a page loads
│  ├─ page.tsx                 // /shop
│  └─ [id]/
│     ├─ page.tsx              // /shop/42
│     ├─ error.tsx             // 'use client' error boundary
│     └─ not-found.tsx
├─ docs/[...slug]/page.tsx     // /docs/a/b/c   → params.slug = ['a','b','c']
└─ api/orders/route.ts         // GET/POST /api/orders

// app/shop/[id]/page.tsx
import { notFound } from 'next/navigation';
export default async function ProductPage({ params }: { params: Promise&lt;{ id: string }&gt; }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  return &lt;h1&gt;{product.name}&lt;/h1&gt;;
}
export async function generateStaticParams() {         // pre-render popular ids at build time
  return (await topProducts()).map(p =&gt; ({ id: String(p.id) }));
}</code></pre>` },
    { heading: 'In real tools', html: `<p>File-based routing is shared by most meta-frameworks: Nuxt (<code>pages/[id].vue</code>), SvelteKit (<code>src/routes/[id]/+page.svelte</code>), Astro (<code>src/pages/[id].astro</code>), Remix/React Router framework mode, TanStack Start and Expo Router for React Native. Next.js also still supports the older <code>pages/</code> router with <code>getServerSideProps</code> and <code>getStaticProps</code>, which you will meet in older codebases.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Putting <code>&lt;html&gt;</code> in nested layouts.</li><li>Forgetting that <code>error.tsx</code> must be a client component.</li><li>Expecting a layout to re-render on navigation (it does not; use <code>template.tsx</code> if you need that).</li><li>Mixing <code>app/</code> and <code>pages/</code> routes for the same URL.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use route groups to give sections their own layouts.</li><li>Add <code>loading.tsx</code> and <code>error.tsx</code> per section.</li><li>Pre-render popular dynamic pages with <code>generateStaticParams</code>.</li><li>Colocate components in private <code>_folders</code>.</li></ol>` }
  ],
  recap: [
    'Folders are URL segments; page.tsx makes a route.',
    'layout.tsx wraps and persists; loading, error and not-found are boundaries.',
    '[id], [...slug] and [[...slug]] are dynamic segments.',
    '(groups) organise without changing URLs; route.ts makes API endpoints.',
    'Link prefetches and only re-renders changed segments.'
  ],
  exercises: [
    {
      id: 'nr-manifest', title: 'Build a route manifest from app/ files',
      instructions: '<p>Write <code>buildRoutes(files)</code>: given paths like <code>\'app/shop/[id]/page.tsx\'</code>, return the routes for every <code>page.tsx</code> and <code>route.ts</code>, as <code>{ url, kind, layouts }</code> sorted by url, where:</p><ul><li><code>url</code>: segments joined with <code>/</code>, starting with <code>/</code>; route groups <code>(name)</code> are removed; <code>[id]</code> becomes <code>:id</code>, <code>[...slug]</code> becomes <code>*slug</code>.</li><li><code>kind</code>: <code>\'page\'</code> or <code>\'api\'</code>.</li><li><code>layouts</code>: the directories (as written, e.g. <code>\'app\'</code>, <code>\'app/(marketing)\'</code>) that contain a <code>layout.tsx</code> on the way down to the file, outermost first.</li></ul>',
      starter: `function buildRoutes(files) {
  return [];
}

console.log(buildRoutes(['app/layout.tsx', 'app/page.tsx', 'app/(marketing)/pricing/page.tsx', 'app/shop/[id]/page.tsx']));`,
      solution: `function buildRoutes(files) {
  const set = new Set(files);
  const out = [];
  for (const f of files) {
    const m = /^(.*)\\/(page\\.tsx|route\\.ts)$/.exec(f);
    if (!m) continue;
    const dirs = m[1].split('/');            // ['app', '(marketing)', 'pricing']
    const segs = dirs.slice(1)
      .filter(s => !/^\\(.*\\)$/.test(s))
      .map(s => s.startsWith('[...') ? '*' + s.slice(4, -1) : s.startsWith('[') ? ':' + s.slice(1, -1) : s);
    const layouts = [];
    for (let i = 1; i <= dirs.length; i++) {
      const d = dirs.slice(0, i).join('/');
      if (set.has(d + '/layout.tsx')) layouts.push(d);
    }
    out.push({ url: '/' + segs.join('/'), kind: m[2] === 'page.tsx' ? 'page' : 'api', layouts });
  }
  return out.sort((a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0));
}

console.log(buildRoutes(['app/layout.tsx', 'app/page.tsx', 'app/(marketing)/pricing/page.tsx', 'app/shop/[id]/page.tsx']));`,
      tests: `
        const files = ['app/layout.tsx', 'app/page.tsx', 'app/(marketing)/layout.tsx', 'app/(marketing)/pricing/page.tsx', 'app/shop/layout.tsx', 'app/shop/page.tsx', 'app/shop/loading.tsx', 'app/shop/[id]/page.tsx', 'app/docs/[...slug]/page.tsx', 'app/api/orders/route.ts', 'app/_components/Card.tsx'];
        const r = buildRoutes(files);
        test('urls', () => assertEqual(r.map(x => x.url), ['/', '/api/orders', '/docs/*slug', '/pricing', '/shop', '/shop/:id']));
        test('kinds', () => assertEqual(r.find(x => x.url === '/api/orders').kind, 'api'));
        test('group layout applies, group not in url', () => assertEqual(r.find(x => x.url === '/pricing').layouts, ['app', 'app/(marketing)']));
        test('nested layouts outermost first', () => assertEqual(r.find(x => x.url === '/shop/:id').layouts, ['app', 'app/shop']));
        test('ignores non-route files', () => assertEqual(r.length, 6));
      `,
      hint: 'Split the directory part; drop (groups) for the url; collect layouts by checking dir + "/layout.tsx" for each prefix.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'nr-layout', title: 'The filter sidebar keeps its state',
      instructions: '<p>In <code>app/shop/layout.tsx</code> a sidebar holds an "expanded sections" state. Moving from <code>/shop/1</code> to <code>/shop/2</code> keeps the sections expanded, but the team wants them to reset on every product. What do they change?</p>',
      options: [
        { text: 'Move the sidebar into app/shop/template.tsx (re-mounted on navigation) or key it by the product id', why: 'Layouts persist by design; templates re-mount.' },
        { text: 'Use <a href> instead of Link', why: 'A full reload loses everything, including speed.' },
        { text: 'Add export const dynamic = "force-dynamic"', why: 'That changes caching, not component state.' },
        { text: 'It is a Next.js bug', why: 'Persistence is the point of layouts.' }
      ],
      answer: 0,
      hint: 'Which file re-mounts on every navigation?'
    }
  ],
  quiz: [
    { q: 'Which file makes a folder a reachable route?', options: ['page.tsx', 'layout.tsx', 'index.ts'], answer: 0, explain: 'Layouts alone do not.' },
    { q: 'What does a (marketing) folder do?', options: ['Groups routes and layouts without adding a URL segment', 'Makes a dynamic param', 'Hides the route'], answer: 0, explain: 'Route groups.' },
    { q: 'app/docs/[...slug]/page.tsx matches /docs/a/b with slug:', options: ["['a', 'b']", "'a/b'", "'b'"], answer: 0, explain: 'Catch-all arrays.' },
    { q: 'loading.tsx is:', options: ['An automatic Suspense fallback for the segment', 'A spinner library', 'A server action'], answer: 0, explain: 'Wraps the page in Suspense.' },
    { q: 'An API endpoint in the App Router is a:', options: ['route.ts exporting GET/POST functions', 'page.tsx returning JSON', 'layout.tsx'], answer: 0, explain: 'Route handlers.' }
  ],
  project: {
    id: 'nr-project', title: 'App folder for a course platform',
    kind: 'decision',
    instructions: '<p>Plan the <code>app/</code> folder for a course platform: marketing pages (home, pricing) with their own header, a signed-in area with a sidebar (dashboard, my courses, course player at /learn/:course/:lesson), docs at /docs/anything/deep, an API for progress updates, and a login modal that opens over any page but also works as a full page at /login.</p>',
    prompts: [{ label: 'Folder tree.', rows: 10 }, { label: 'Boundaries and pre-rendering.', rows: 3 }],
    checklist: ['(marketing) and (app) route groups with separate layouts.', 'learn/[course]/[lesson]/page.tsx.', 'docs/[...slug].', 'api/progress/route.ts.', '@modal + (.)login intercepting route.', 'loading/error per area; generateStaticParams for docs.'],
    model: '<pre>app/\n  layout.tsx\n  @modal/(.)login/page.tsx     ← modal over current page\n  @modal/default.tsx\n  login/page.tsx               ← full page\n  (marketing)/layout.tsx  page.tsx  pricing/page.tsx\n  (app)/layout.tsx  loading.tsx  error.tsx\n     dashboard/page.tsx\n     courses/page.tsx\n     learn/[course]/[lesson]/page.tsx\n  docs/[...slug]/page.tsx      ← generateStaticParams from MDX files\n  api/progress/route.ts        ← POST</pre>',
    hint: 'Groups for layouts, dynamic folders for params, parallel + intercepting routes for the modal.'
  }
});

window.LESSONS.push({
  id: 'nextserver',
  title: 'React Server Components and data fetching in Next.js',
  summary: 'Server components that fetch data directly and ship no JavaScript, client components marked with "use client", the boundary between them, caching and revalidation, and the RSC payload.',
  sections: [
    { heading: 'The problem', html: `<p>Classic SSR renders HTML on the server but still ships <i>all</i> component code to the browser for hydration, including components that only display data, plus the libraries they use (a markdown parser, a date library). Data fetching also usually goes server → API → browser → API again. React Server Components (RSC) let components that never need interactivity stay on the server entirely.</p>${META_NOTE}` },
    { heading: 'How it works', html: `<ul><li>In the App Router, components are <b>server components by default</b>. They can be <code>async</code>, read databases, files and secrets directly, and their code is never sent to the browser.</li><li>A file starting with <code>'use client'</code> marks a <b>client boundary</b>: that component and everything it imports are bundled for the browser, and can use state, effects and event handlers.</li><li>Server components can render client components and pass them <b>serialisable props</b> (no functions, no class instances), or pass server-rendered JSX as <code>children</code>.</li><li>Client components cannot import server components, but can receive them as children.</li><li>Data fetching: <code>await</code> in the component; parallelise with <code>Promise.all</code>; stream slow parts behind Suspense.</li><li>Caching: <code>fetch(url, { next: { revalidate: 60, tags: ['products'] } })</code>, <code>revalidateTag</code>/<code>revalidatePath</code> after changes, and the <code>'use cache'</code> directive in newer versions. Cookies and headers make a route dynamic.</li><li><code>import 'server-only'</code> guards modules (like the DB client) against being imported into client code.</li></ul><p>Toggle <code>'use client'</code> on components in the widget and watch the bundle change.</p>` },
    { heading: 'Under the hood', html: `<p>On the server, React renders the server component tree into the <b>RSC payload</b>: a streamed, JSON-like description of the UI where server components are already resolved into elements, and client components appear as <i>references</i> (module id + export name) with their props. The HTML for first load is produced from that payload; on client navigation, only the payload is fetched. In the browser, React loads the referenced client modules, renders the tree, and hydrates only the client parts. The bundler follows <code>'use client'</code> to split the module graph into a server graph and a client graph.</p>` },
    { heading: 'Worked example', html: `<pre><code>// app/products/[id]/page.tsx  (server component: no 'use client')
import 'server-only';
import { db } from '@/lib/db';
import { marked } from 'marked';                 // stays on the server
import { AddToCart } from './AddToCart';         // client component
import { Reviews } from './Reviews';

export default async function Page({ params }) {
  const { id } = await params;
  const product = await db.product.find(id);     // direct DB access, secrets safe
  return (
    &lt;article&gt;
      &lt;h1&gt;{product.name}&lt;/h1&gt;
      &lt;div dangerouslySetInnerHTML={{ __html: marked(product.description) }} /&gt;
      &lt;AddToCart productId={product.id} price={product.price} /&gt;   {/* serialisable props */}
      &lt;Suspense fallback={&lt;p&gt;Loading reviews…&lt;/p&gt;}&gt;&lt;Reviews id={id} /&gt;&lt;/Suspense&gt;
    &lt;/article&gt;
  );
}

// app/products/[id]/AddToCart.tsx
'use client';
import { useState } from 'react';
export function AddToCart({ productId, price }) {
  const [qty, setQty] = useState(1);
  return &lt;button onClick={() =&gt; addToCart(productId, qty)}&gt;Add {qty} · €{price * qty}&lt;/button&gt;;
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Next.js App Router is the main production implementation of RSC; React Router (framework mode), Waku, Parcel and TanStack Start have added or are adding RSC support. Other frameworks reach similar goals differently: Astro islands (lesson 15.6), Nuxt server components and <code>&lt;NuxtIsland&gt;</code>, Qwik resumability.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Putting <code>'use client'</code> at the top of a page, turning the whole tree into client code.</li><li>Passing functions or class instances as props to client components.</li><li>Importing server-only modules (DB clients, secrets) from client components.</li><li>Sequential awaits that create waterfalls; use Promise.all or Suspense.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Keep client components small leaves (buttons, forms, widgets).</li><li>Pass server JSX into client components as children.</li><li>Guard server modules with <code>server-only</code>.</li><li>Tag cached data and revalidate tags after mutations.</li></ol>` }
  ],
  recap: [
    'Server components are the default; their code never ships to the browser.',
    '"use client" marks a boundary; everything imported below it is client code.',
    'Props across the boundary must be serialisable.',
    'The RSC payload carries rendered output plus references to client components.',
    'Cache with revalidate and tags; cookies make a route dynamic.'
  ],
  exercises: [
    {
      id: 'ns-bundle', title: 'Which modules end up in the browser?',
      instructions: '<p>Write <code>clientBundle(modules, entry)</code>. <code>modules</code> maps a file name to <code>{ directive, imports }</code> where <code>directive</code> is <code>\'use client\'</code>, <code>\'server-only\'</code> or <code>null</code>. Starting from the <code>entry</code> (a server component), walk the import graph. A module with <code>\'use client\'</code> and <b>everything it imports</b> (transitively) goes into the client bundle; modules reached only through server code stay on the server. Return the client module names sorted. If a <code>\'server-only\'</code> module would end up in the client bundle, throw an <code>Error</code> whose message contains its name.</p>',
      starter: `function clientBundle(modules, entry) {
  return [];
}

const mods = {
  'page.tsx': { directive: null, imports: ['db.ts', 'marked', 'AddToCart.tsx', 'Price.tsx'] },
  'db.ts': { directive: 'server-only', imports: [] },
  'marked': { directive: null, imports: [] },
  'AddToCart.tsx': { directive: 'use client', imports: ['Price.tsx', 'cart-store.ts'] },
  'Price.tsx': { directive: null, imports: ['format.ts'] },
  'format.ts': { directive: null, imports: [] },
  'cart-store.ts': { directive: null, imports: [] }
};
console.log(clientBundle(mods, 'page.tsx'));`,
      solution: `function clientBundle(modules, entry) {
  const client = new Set(), visitedServer = new Set();
  function walkClient(name) {
    if (client.has(name)) return;
    const m = modules[name];
    if (m.directive === 'server-only') throw new Error('Server-only module imported into client code: ' + name);
    client.add(name);
    m.imports.forEach(walkClient);
  }
  function walkServer(name) {
    if (visitedServer.has(name)) return;
    visitedServer.add(name);
    const m = modules[name];
    if (m.directive === 'use client') { walkClient(name); return; }
    m.imports.forEach(walkServer);
  }
  walkServer(entry);
  return [...client].sort();
}

const mods = {
  'page.tsx': { directive: null, imports: ['db.ts', 'marked', 'AddToCart.tsx', 'Price.tsx'] },
  'db.ts': { directive: 'server-only', imports: [] },
  'marked': { directive: null, imports: [] },
  'AddToCart.tsx': { directive: 'use client', imports: ['Price.tsx', 'cart-store.ts'] },
  'Price.tsx': { directive: null, imports: ['format.ts'] },
  'format.ts': { directive: null, imports: [] },
  'cart-store.ts': { directive: null, imports: [] }
};
console.log(clientBundle(mods, 'page.tsx'));`,
      tests: `
        const mods = {
          'page.tsx': { directive: null, imports: ['db.ts', 'marked', 'AddToCart.tsx', 'Price.tsx'] },
          'db.ts': { directive: 'server-only', imports: [] },
          'marked': { directive: null, imports: [] },
          'AddToCart.tsx': { directive: 'use client', imports: ['Price.tsx', 'cart-store.ts'] },
          'Price.tsx': { directive: null, imports: ['format.ts'] },
          'format.ts': { directive: null, imports: [] },
          'cart-store.ts': { directive: null, imports: [] }
        };
        test('client boundary and its imports', () => assertEqual(clientBundle(mods, 'page.tsx'), ['AddToCart.tsx', 'Price.tsx', 'cart-store.ts', 'format.ts']));
        test('server-only code stays out', () => { const r = clientBundle(mods, 'page.tsx'); assert(!r.includes('db.ts') && !r.includes('marked')); });
        test('no client components → empty', () => assertEqual(clientBundle({ 'a': { directive: null, imports: ['b'] }, 'b': { directive: null, imports: [] } }, 'a'), []));
        test('server-only leak throws', () => { const bad = { 'page': { directive: null, imports: ['Btn'] }, 'Btn': { directive: 'use client', imports: ['db'] }, 'db': { directive: 'server-only', imports: [] } }; let msg = ''; try { clientBundle(bad, 'page'); } catch (e) { msg = e.message; } assert(msg.includes('db'), 'Expected an error naming db'); });
      `,
      hint: 'Two walks: a server walk that switches to a client walk at "use client"; the client walk adds everything and throws on server-only.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ns-props', title: 'Functions cannot be passed to Client Components',
      instructions: '<p>A server page renders <code>&lt;SortMenu onChange={(v) =&gt; console.log(v)} /&gt;</code> where SortMenu is a client component. Next.js errors: "Functions cannot be passed directly to Client Components". Best fix?</p>',
      options: [
        { text: 'Handle the change inside the client component (e.g. update the URL with useRouter), or pass a server action', why: 'Only serialisable data or server actions can cross the boundary.' },
        { text: 'Add "use client" to the page', why: 'Turns the whole page into client code and loses server data fetching.' },
        { text: 'JSON.stringify the function', why: 'Functions are not data.' },
        { text: 'Disable the warning', why: 'It is an error for a reason.' }
      ],
      answer: 0,
      hint: 'What can travel in the RSC payload?'
    }
  ],
  quiz: [
    { q: 'In the App Router, a component without any directive is:', options: ['A server component', 'A client component', 'An API route'], answer: 0, explain: 'Server by default.' },
    { q: '"use client" affects:', options: ['That module and everything it imports', 'Only that one function', 'Only CSS'], answer: 0, explain: 'It marks a boundary in the module graph.' },
    { q: 'Server components can:', options: ['Be async and read the database directly', 'Use useState', 'Handle onClick'], answer: 0, explain: 'No state or effects.' },
    { q: 'The RSC payload contains client components as:', options: ['References (module id + export) with their props', 'Inlined source code', 'Images'], answer: 0, explain: 'The browser loads the module.' },
    { q: 'import "server-only" is used to:', options: ['Make the build fail if the module is imported into client code', 'Speed up the server', 'Enable SSR'], answer: 0, explain: 'Protects secrets.' }
  ],
  project: {
    id: 'ns-project', title: 'Split a product page',
    kind: 'decision',
    instructions: '<p>A product page (currently one big client component) contains: breadcrumbs, a gallery with zoom, a description rendered from Markdown, price and stock (from the database), an "add to cart" button with quantity, reviews (slow API, 800 ms), "customers also bought" (ML service, 1.5 s) and a recently-viewed strip that reads localStorage.</p>',
    prompts: [{ label: 'Server vs client for each part.', rows: 6 }, { label: 'Streaming and caching.', rows: 3 }],
    checklist: ['Server: breadcrumbs, description (Markdown), price/stock, reviews, also-bought.', 'Client: gallery zoom, add-to-cart, recently viewed.', 'Suspense around reviews and also-bought.', 'Tags: product:id for price/stock; revalidateTag after admin edits.', 'Client parts small; data passed as serialisable props.'],
    model: '<p>The page is a server component. Server: breadcrumbs, Markdown description (the parser stays on the server), price/stock (tag <code>product:42</code>, revalidated by the admin action). Reviews and also-bought are async server components in separate <code>Suspense</code> boundaries so they stream in. Client leaves: <code>&lt;Gallery images={...} /&gt;</code>, <code>&lt;AddToCart id price /&gt;</code>, <code>&lt;RecentlyViewed /&gt;</code> (reads localStorage in an effect). Bundle shrinks to the three client components.</p>',
    hint: 'Interactive or browser-only → client; everything else stays on the server.'
  }
});

window.LESSONS.push({
  id: 'nextactions',
  title: 'Mutations in Next.js: server actions, route handlers and revalidation',
  summary: 'Server functions marked "use server" that forms can call directly, validation and authorisation inside them, revalidating cached data, pending states, and when to use route handlers instead.',
  sections: [
    { heading: 'The problem', html: `<p>To save a form in a classic React app you write an API endpoint, a fetch call, loading and error handling, and then refresh the data. Next.js server actions let a form call a server function directly, with the framework handling the request, and they work even before JavaScript has loaded.</p>${META_NOTE}` },
    { heading: 'How it works', html: `<ul><li>A function in a file (or body) marked <code>'use server'</code> becomes a <b>server action</b>: callable from forms (<code>&lt;form action={createPost}&gt;</code>) and client components.</li><li>It receives <code>FormData</code> (or arguments), runs on the server, and can write to the database, then call <code>revalidatePath('/posts')</code> or <code>revalidateTag('posts')</code>, and <code>redirect()</code>.</li><li><b>Progressive enhancement</b>: the form posts normally if JavaScript has not loaded yet.</li><li>Pending and results: <code>useActionState(action, initial)</code> returns <code>[state, formAction, isPending]</code>; <code>useFormStatus()</code> gives the pending state inside the form; <code>useOptimistic</code> shows optimistic UI.</li><li><b>Security</b>: every action is a public HTTP endpoint. Always validate input (Zod) and check authentication and authorisation <i>inside</i> the action.</li><li><b>Route handlers</b> (<code>route.ts</code>) are better for webhooks, public APIs, mobile clients and non-form requests.</li></ul><p>Follow one submission in the workflow lab.</p>` },
    { heading: 'Under the hood', html: `<p>At build time each server action gets an id. The client receives only that id; calling the action sends a POST to the current page with the id and the serialised arguments. The server runs the function, and if it revalidated paths or tags, the response includes a fresh RSC payload for the current route, so the UI updates in the same round trip. Without JavaScript, the form's hidden fields carry the action id and the browser does a normal form POST followed by a redirect or re-render.</p>` },
    { heading: 'Worked example', html: `<pre><code>// app/posts/actions.ts
'use server';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const schema = z.object({ title: z.string().min(3), body: z.string().min(10) });

export async function createPost(prev: State, formData: FormData): Promise&lt;State&gt; {
  const user = await getSessionUser();
  if (!user) return { error: 'Please sign in' };                       // authn
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const post = await db.post.create({ data: { ...parsed.data, authorId: user.id } });
  revalidatePath('/posts');                                            // refresh the list
  redirect('/posts/' + post.id);
}

// app/posts/new/NewPostForm.tsx
'use client';
import { useActionState } from 'react';
import { createPost } from '../actions';
export function NewPostForm() {
  const [state, action, pending] = useActionState(createPost, {});
  return (
    &lt;form action={action}&gt;
      &lt;input name="title" /&gt;{state.fieldErrors?.title &amp;&amp; &lt;p role="alert"&gt;{state.fieldErrors.title[0]}&lt;/p&gt;}
      &lt;textarea name="body" /&gt;
      &lt;button disabled={pending}&gt;{pending ? 'Saving…' : 'Publish'}&lt;/button&gt;
    &lt;/form&gt;
  );
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Server actions are a React feature (server functions) implemented by Next.js and other RSC frameworks. Remix/React Router has a similar model with route <code>action</code> functions; SvelteKit has form actions (<code>+page.server.ts</code> exporting <code>actions</code>); Nuxt uses server API routes (<code>server/api/*.ts</code>) called with <code>$fetch</code>. Libraries such as next-safe-action add validation and auth middleware to actions.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Trusting that only your form calls the action; skipping auth checks.</li><li>No validation because "the client already validated".</li><li>Forgetting to revalidate, so lists stay stale.</li><li>Using server actions for public APIs or webhooks instead of route handlers.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Validate with a schema and check permissions in every action.</li><li>Return structured field errors for forms.</li><li>Revalidate the smallest path or tag that changed.</li><li>Keep actions thin: call a service layer that tests can reach.</li></ol>` }
  ],
  recap: [
    '"use server" functions are callable from forms and client components.',
    'They work without JavaScript (progressive enhancement).',
    'useActionState and useFormStatus give results and pending states.',
    'Every action is a public endpoint: validate and authorise inside.',
    'Revalidate paths or tags after writing; use route handlers for public APIs.'
  ],
  exercises: [
    {
      id: 'na-action', title: 'Write a safe server action',
      instructions: '<p>Write <code>makeUpdateProfile({ getUser, db, revalidatePath })</code> returning an async action <code>(prevState, formData)</code>. <code>formData</code> is a <code>Map</code> with <code>get(name)</code>. The action must, in order:</p><ol><li>Return <code>{ error: \'Not signed in\' }</code> if <code>await getUser()</code> is null.</li><li>Validate: <code>name</code> trimmed must be 2–40 characters (<code>\'Name must be 2 to 40 characters\'</code>); <code>bio</code> at most 160 characters (<code>\'Bio is too long\'</code>). Return <code>{ fieldErrors: { name?, bio? } }</code> with all errors.</li><li>Only update the signed-in user: if <code>formData.get(\'userId\')</code> is present and differs from the user\'s id, return <code>{ error: \'Forbidden\' }</code>.</li><li>Call <code>await db.updateUser(user.id, { name, bio })</code> (name trimmed), then <code>revalidatePath(\'/u/\' + user.handle)</code>, and return <code>{ ok: true }</code>.</li></ol>',
      starter: `function makeUpdateProfile({ getUser, db, revalidatePath }) {
  return async function updateProfile(prevState, formData) {
    await db.updateUser(formData.get('userId'), { name: formData.get('name'), bio: formData.get('bio') });
    return { ok: true };
  };
}

const fd = new Map([['name', '  Ana  '], ['bio', 'Woodworker']]);
const action = makeUpdateProfile({ getUser: async () => ({ id: 7, handle: 'ana' }), db: { updateUser: async (...a) => console.log('update', a) }, revalidatePath: p => console.log('revalidate', p) });
action({}, fd).then(r => console.log(r));`,
      solution: `function makeUpdateProfile({ getUser, db, revalidatePath }) {
  return async function updateProfile(prevState, formData) {
    const user = await getUser();
    if (!user) return { error: 'Not signed in' };
    const name = String(formData.get('name') || '').trim();
    const bio = String(formData.get('bio') || '');
    const fieldErrors = {};
    if (name.length < 2 || name.length > 40) fieldErrors.name = 'Name must be 2 to 40 characters';
    if (bio.length > 160) fieldErrors.bio = 'Bio is too long';
    if (Object.keys(fieldErrors).length) return { fieldErrors };
    const target = formData.get('userId');
    if (target != null && String(target) !== String(user.id)) return { error: 'Forbidden' };
    await db.updateUser(user.id, { name, bio });
    revalidatePath('/u/' + user.handle);
    return { ok: true };
  };
}

const fd = new Map([['name', '  Ana  '], ['bio', 'Woodworker']]);
const action = makeUpdateProfile({ getUser: async () => ({ id: 7, handle: 'ana' }), db: { updateUser: async (...a) => console.log('update', a) }, revalidatePath: p => console.log('revalidate', p) });
action({}, fd).then(r => console.log(r));`,
      tests: `
        function setup(user) { const calls = []; const a = makeUpdateProfile({ getUser: async () => user, db: { updateUser: async (id, d) => calls.push(['update', id, d]) }, revalidatePath: p => calls.push(['revalidate', p]) }); return { a, calls }; }
        const ana = { id: 7, handle: 'ana' };
        test('not signed in', async () => { const { a, calls } = setup(null); assertEqual(await a({}, new Map([['name', 'Ana']])), { error: 'Not signed in' }); assertEqual(calls, []); });
        test('validation collects errors', async () => { const { a, calls } = setup(ana); assertEqual(await a({}, new Map([['name', ' A '], ['bio', 'x'.repeat(161)]])), { fieldErrors: { name: 'Name must be 2 to 40 characters', bio: 'Bio is too long' } }); assertEqual(calls, []); });
        test('cannot update someone else', async () => { const { a, calls } = setup(ana); assertEqual(await a({}, new Map([['name', 'Ana'], ['bio', ''], ['userId', '8']])), { error: 'Forbidden' }); assertEqual(calls, []); });
        test('success updates own user and revalidates', async () => { const { a, calls } = setup(ana); assertEqual(await a({}, new Map([['name', '  Ana  '], ['bio', 'Woodworker'], ['userId', '7']])), { ok: true }); assertEqual(calls, [['update', 7, { name: 'Ana', bio: 'Woodworker' }], ['revalidate', '/u/ana']]); });
      `,
      hint: 'Check user, then collect fieldErrors, then compare userId with user.id, then update with user.id (never the form value).'
    },
    {
      kind: 'scenario', type: 'sort', id: 'na-which', title: 'Server action or route handler?',
      instructions: '<p>Choose the better fit in a Next.js app.</p>',
      buckets: ['Server action', 'Route handler'],
      items: [
        { text: 'The "edit profile" form', bucket: 'Server action', why: 'Form + revalidation in one round trip.' },
        { text: 'Stripe webhook', bucket: 'Route handler', why: 'External caller, raw body, signature check.' },
        { text: 'Public JSON API used by the iOS app', bucket: 'Route handler', why: 'Stable URL and HTTP semantics.' },
        { text: 'A "like" button on a post', bucket: 'Server action', why: 'Called from your own UI, with useOptimistic.' },
        { text: 'RSS feed at /feed.xml', bucket: 'Route handler', why: 'GET returning XML.' }
      ],
      hint: 'Who calls it: your own UI or someone else?'
    }
  ],
  quiz: [
    { q: 'A server action is:', options: ['A "use server" function the client can call, running on the server', 'A client hook', 'A CSS feature'], answer: 0, explain: 'Sent as a POST with an action id.' },
    { q: 'Why must actions check authorisation themselves?', options: ['They are public endpoints anyone can call', 'Next.js forbids middleware', 'For speed'], answer: 0, explain: 'Never trust the caller.' },
    { q: 'After creating a post, the list updates when the action calls:', options: ["revalidatePath('/posts') or revalidateTag", 'window.location.reload()', 'useEffect'], answer: 0, explain: 'Fresh RSC payload in the response.' },
    { q: 'useActionState returns:', options: ['[state, formAction, isPending]', '[value, setValue]', 'A promise'], answer: 0, explain: 'Results and pending state.' },
    { q: 'Which is better for a third-party webhook?', options: ['A route handler (route.ts)', 'A server action', 'A client component'], answer: 0, explain: 'External HTTP callers.' }
  ],
  project: {
    id: 'na-project', title: 'Comments with server actions',
    kind: 'decision',
    instructions: '<p>Add comments to blog posts: signed-in users can post (max 1000 characters), edit their own within 15 minutes, and moderators can delete any. New comments should appear instantly for the author and within a minute for others. A spam filter API must check each comment.</p>',
    prompts: [{ label: 'Actions and checks.', rows: 5 }, { label: 'UI updates and caching.', rows: 3 }],
    checklist: ['addComment / editComment / deleteComment actions, each validating and authorising.', 'Ownership + 15 min window enforced on the server.', 'Moderator role check for delete.', 'Spam check inside the action.', 'useOptimistic for the author; revalidateTag(post:id) for others (ISR 60 s).'],
    model: '<p>Three actions in <code>actions.ts</code>. Each: get session (401 → error), Zod-parse input, then check: edit requires <code>comment.authorId === user.id && now - createdAt < 15 min</code>; delete requires owner or <code>user.role === \'moderator\'</code>. addComment calls the spam API before inserting. After writing, <code>revalidateTag(\'comments:\' + postId)</code>. Comments are fetched with that tag and revalidate: 60. The form uses <code>useOptimistic</code> to show the comment immediately and <code>useActionState</code> for errors.</p>',
    hint: 'Every rule lives inside the action, not in the button.'
  }
});

window.LESSONS.push({
  id: 'nuxt',
  title: 'Nuxt: the meta-framework for Vue',
  summary: 'Nuxt\'s directory conventions, auto-imports, file routing, layouts, data fetching with useFetch and useAsyncData, the Nitro server and server routes, route rules for hybrid rendering, and modules.',
  sections: [
    { heading: 'The problem', html: `<p>A Vue app that needs SEO, server rendering, API routes and deployment to many hosts would otherwise need Vue Router, an SSR setup, a Node server, data-fetching glue and build configuration wired together by hand. Nuxt bundles all of this with conventions, the way Next.js does for React.</p>${META_NOTE}` },
    { heading: 'How it works', html: `<ul><li>Directories by convention (Nuxt 4 puts app code under <code>app/</code>): <code>pages/</code> (file routes, <code>[id].vue</code>, <code>[...slug].vue</code>), <code>layouts/</code>, <code>components/</code>, <code>composables/</code>, <code>middleware/</code> (route guards), <code>plugins/</code>, and <code>server/</code> at the root.</li><li><b>Auto-imports</b>: components, composables and Vue APIs (<code>ref</code>, <code>computed</code>) are available without import statements.</li><li><b>Data fetching</b>: <code>useFetch('/api/products')</code> and <code>useAsyncData(key, fn)</code> run on the server during SSR, put the result in the <b>payload</b>, and reuse it on the client during hydration, so the request is not repeated.</li><li><b>Nitro</b>, the server engine: <code>server/api/products.get.ts</code> becomes <code>GET /api/products</code> using <code>defineEventHandler</code>; deploys to Node, serverless, edge workers or static hosting with presets.</li><li><b>Route rules</b> mix rendering modes: <code>routeRules: { '/': { prerender: true }, '/blog/**': { isr: 3600 }, '/admin/**': { ssr: false } }</code>.</li><li><b>Modules</b> add features with one line: <code>@nuxt/image</code>, <code>@nuxt/content</code>, <code>@pinia/nuxt</code>, <code>@nuxtjs/i18n</code>, <code>@nuxt/ui</code>.</li><li>State: <code>useState('key', () =&gt; init)</code> for SSR-safe shared state, or Pinia.</li></ul><p>Follow a page load through Nuxt and Nitro in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p>Nuxt generates a <code>.nuxt/</code> folder with the router config, type declarations for auto-imports and a virtual app entry. During SSR, each <code>useFetch</code>/<code>useAsyncData</code> call registers a promise; Nuxt waits for them, renders the app with <code>renderToString</code>, and serialises the results into <code>window.__NUXT__</code> (the payload). On the client, the same composables find their key in the payload and return the data immediately. Calls to <code>/api/*</code> during SSR go directly to the Nitro handler in-process, without an HTTP round trip. Nitro bundles the server for the chosen preset (node-server, vercel, cloudflare, netlify…).</p>` },
    { heading: 'Worked example', html: `<pre><code>// server/api/products/[id].get.ts       → GET /api/products/:id  (Nitro)
export default defineEventHandler(async (event) =&gt; {
  const id = getRouterParam(event, 'id');
  const product = await db.product.find(id);
  if (!product) throw createError({ statusCode: 404, statusMessage: 'Not found' });
  return product;
});

&lt;!-- app/pages/products/[id].vue --&gt;
&lt;script setup lang="ts"&gt;
const route = useRoute();                                  // auto-imported
const { data: product, error } = await useFetch(\`/api/products/\${route.params.id}\`);
useSeoMeta({ title: () =&gt; product.value?.name });
&lt;/script&gt;
&lt;template&gt;
  &lt;NuxtLayout name="shop"&gt;
    &lt;h1&gt;{{ product?.name }}&lt;/h1&gt;
    &lt;AddToCart :id="product?.id" /&gt;                           &lt;!-- components/AddToCart.vue, auto-imported --&gt;
  &lt;/NuxtLayout&gt;
&lt;/template&gt;

// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pinia/nuxt', '@nuxt/image'],
  routeRules: { '/': { prerender: true }, '/products/**': { swr: 600 }, '/account/**': { ssr: false } }
});</code></pre>` },
    { heading: 'In real tools', html: `<p>Nuxt is the standard meta-framework for Vue (used by GitLab docs, Upwork and many content sites). Nitro is also used standalone and by other frameworks (Analog for Angular, SolidStart via Vinxi). Nuxt DevTools shows routes, payloads, components and module state. Commands: <code>npx nuxi init</code>, <code>nuxi dev</code>, <code>nuxi build</code>, <code>nuxi generate</code> (fully static).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Using plain <code>fetch</code> or <code>$fetch</code> in setup for initial data, fetching twice (server and client).</li><li>Module-level <code>ref</code>s for shared state on the server, leaking between users; use <code>useState</code> or Pinia.</li><li>Accessing <code>window</code> during SSR; use <code>onMounted</code> or <code>&lt;ClientOnly&gt;</code>.</li><li>Not giving <code>useAsyncData</code> a unique key.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Fetch initial data with useFetch/useAsyncData; use $fetch for user actions.</li><li>Keep API logic in <code>server/</code>, validated.</li><li>Set routeRules per section.</li><li>Prefer official modules over hand-written integrations.</li></ol>` }
  ],
  recap: [
    'Nuxt adds file routing, layouts, auto-imports and SSR to Vue.',
    'useFetch/useAsyncData run on the server and hydrate from the payload.',
    'Nitro powers server routes and deploys anywhere via presets.',
    'routeRules mix prerender, ISR/SWR, SSR and CSR per path.',
    'Modules add common features in one line.'
  ],
  exercises: [
    {
      id: 'nx-payload', title: 'Fetch once: the SSR payload',
      instructions: '<p>Write <code>createNuxtApp(mode, payload = {})</code> where <code>mode</code> is <code>\'server\'</code> or <code>\'client\'</code>. It returns <code>{ useAsyncData(key, fn), payload }</code>:</p><ul><li>On the server: call <code>fn()</code>, store the result in <code>payload[key]</code>, and return <code>{ data }</code> (a Promise). Two calls with the same key in one request share one <code>fn()</code> call.</li><li>On the client: if <code>key</code> is in the payload (from the server), return its data <b>without</b> calling <code>fn</code>, and remove it from the payload so later navigations fetch fresh data. Otherwise call <code>fn()</code>.</li></ul><p>Also write <code>serialize(payload)</code> → a <code>&lt;script&gt;window.__NUXT__=...&lt;/script&gt;</code> string with JSON in which <code>&lt;</code> is escaped as <code>\\u003c</code> (so a product named "&lt;/script&gt;" cannot break the page).</p>',
      starter: `function createNuxtApp(mode, payload = {}) {
  return { payload, async useAsyncData(key, fn) { return { data: await fn() }; } };
}
function serialize(payload) {
  return '<script>window.__NUXT__=' + JSON.stringify(payload) + '</script>';
}

let calls = 0;
const fetchProduct = async () => { calls++; return { id: 1, name: 'Oak bowl' }; };
const server = createNuxtApp('server');
server.useAsyncData('product-1', fetchProduct).then(() => console.log(serialize(server.payload)));`,
      solution: `function createNuxtApp(mode, payload = {}) {
  const pending = new Map();
  return {
    payload,
    async useAsyncData(key, fn) {
      if (mode === 'server') {
        if (!pending.has(key)) pending.set(key, Promise.resolve().then(fn).then(d => { payload[key] = d; return d; }));
        return { data: await pending.get(key) };
      }
      if (Object.prototype.hasOwnProperty.call(payload, key)) {
        const data = payload[key];
        delete payload[key];
        return { data };
      }
      return { data: await fn() };
    }
  };
}
function serialize(payload) {
  return '<script>window.__NUXT__=' + JSON.stringify(payload).replace(/</g, '\\\\u003c') + '</script>';
}

let calls = 0;
const fetchProduct = async () => { calls++; return { id: 1, name: 'Oak bowl' }; };
const server = createNuxtApp('server');
server.useAsyncData('product-1', fetchProduct).then(() => console.log(serialize(server.payload)));`,
      tests: `
        test('server fetches once per key and fills payload', async () => { let n = 0; const s = createNuxtApp('server'); const f = async () => { n++; return { name: 'Bowl' }; }; await Promise.all([s.useAsyncData('p', f), s.useAsyncData('p', f)]); assertEqual(n, 1); assertEqual(s.payload, { p: { name: 'Bowl' } }); });
        test('client hydrates from payload without fetching', async () => { let n = 0; const c = createNuxtApp('client', { p: { name: 'Bowl' } }); const r = await c.useAsyncData('p', async () => { n++; return {}; }); assertEqual(r.data, { name: 'Bowl' }); assertEqual(n, 0); });
        test('second client call fetches fresh', async () => { let n = 0; const c = createNuxtApp('client', { p: 1 }); await c.useAsyncData('p', async () => ++n); const r = await c.useAsyncData('p', async () => ++n); assertEqual([r.data, n], [1, 1]); });
        test('serialize escapes <', () => { const s = serialize({ x: '</script><script>alert(1)' }); assert(!s.slice(8, -9).includes('<'), 'No raw < inside the script body'); assert(s.startsWith('<script>window.__NUXT__=') && s.endsWith('</script>')); assertEqual(JSON.parse(s.slice('<script>window.__NUXT__='.length, -'</script>'.length)), { x: '</script><script>alert(1)' }); });
      `,
      hint: 'Server: cache promises by key and write payload[key]. Client: read and delete payload[key] if present. Escape with .replace(/</g, "\\\\u003c") so the output contains the six characters \\u003c.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'nx-leak', title: 'Users see each other\'s cart',
      instructions: '<p>A Nuxt app has <code>composables/cart.ts</code>: <code>const items = ref([]); export const useCart = () =&gt; ({ items })</code>. In production, a user briefly sees items another user added. Why?</p>',
      options: [
        { text: 'The ref is created once per server process and shared by all requests; use useState(\'cart\') or a Pinia store', why: 'Module-level state lives across requests on the server.' },
        { text: 'The CDN is caching the cart API', why: 'The leak is in server memory during SSR.' },
        { text: 'Vue reactivity is broken', why: 'It works as written; the scope is wrong.' },
        { text: 'Two tabs are open', why: 'Different users.' }
      ],
      answer: 0,
      hint: 'How many times does a module run on a long-lived server?'
    }
  ],
  quiz: [
    { q: 'In Nuxt, server/api/products.get.ts becomes:', options: ['GET /api/products', 'A Vue page', 'A plugin'], answer: 0, explain: 'Nitro file routes.' },
    { q: 'Why use useFetch for initial data instead of $fetch in setup?', options: ['It fetches during SSR and reuses the payload on the client', 'It is shorter', 'It disables SSR'], answer: 0, explain: 'No double fetch.' },
    { q: 'routeRules can:', options: ['Set prerender, ISR/SWR, SSR or client-only per path', 'Only set headers', 'Only redirect'], answer: 0, explain: 'Hybrid rendering.' },
    { q: 'Nitro presets let a Nuxt server:', options: ['Deploy to Node, serverless or edge platforms', 'Run Angular', 'Skip the build'], answer: 0, explain: 'One output per target.' },
    { q: 'SSR-safe shared state in Nuxt uses:', options: ["useState('key') or Pinia", 'A module-level ref', 'window.state'], answer: 0, explain: 'Per-request state.' }
  ],
  project: {
    id: 'nx-project', title: 'Move a Vue SPA to Nuxt',
    kind: 'decision',
    instructions: '<p>A Vue 3 SPA (Vue Router, Pinia, axios, an Express API in a separate repo) for a recipe site wants SEO for recipe pages, faster first load, and one deployment. Plan the migration to Nuxt.</p>',
    prompts: [{ label: 'Steps and mapping of existing pieces.', rows: 6 }, { label: 'Rendering rules and risks.', rows: 3 }],
    checklist: ['routes → pages/ files; guards → middleware/.', 'Pinia via @pinia/nuxt; module-level state removed.', 'axios calls → useFetch for page data, $fetch for actions.', 'Express routes → server/api (Nitro) gradually.', 'routeRules: recipes swr, home prerender, account ssr:false; window access in onMounted.'],
    model: '<p>1) Create Nuxt app, move components (auto-imported) and composables. 2) Turn route records into <code>pages/</code> files; global guards into <code>middleware/auth.global.ts</code>. 3) Add <code>@pinia/nuxt</code>; replace module-level refs. 4) Replace axios in page setup with <code>useFetch</code> (keys per page); keep <code>$fetch</code> in click handlers. 5) Proxy the old Express API first (<code>routeRules: { \'/api/**\': { proxy: ... } }</code>), then port endpoints to <code>server/api</code>. 6) <code>routeRules</code>: home prerender, recipes <code>swr: 3600</code>, account <code>ssr: false</code>. Risks: browser-only libraries (wrap in <code>&lt;ClientOnly&gt;</code>), hydration mismatches.</p>',
    hint: 'Map each SPA piece to its Nuxt convention; migrate the API last.'
  }
});

window.LESSONS.push({
  id: 'sveltekitastro',
  title: 'SvelteKit, Astro, Analog and friends',
  summary: 'SvelteKit\'s +page/+layout files with load functions and form actions, Astro\'s content-first islands architecture with client: directives, Analog for Angular, and how to pick a meta-framework.',
  sections: [
    { heading: 'The problem', html: `<p>Not every site is an app. A documentation site or a marketing site is mostly static content with a few interactive parts, and shipping a full framework runtime for it wastes bandwidth. Other teams like Svelte or Angular and want the same file routing and SSR that Next.js gives React developers.</p>${META_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>SvelteKit</b>: routes in <code>src/routes/</code>; <code>+page.svelte</code> (UI), <code>+page.ts</code> or <code>+page.server.ts</code> exporting <code>load</code> (data, the server one can use secrets), <code>+layout.svelte</code>, <code>+error.svelte</code>, <code>+server.ts</code> (API). Form <code>actions</code> in <code>+page.server.ts</code> with progressive enhancement (<code>use:enhance</code>). Per-route <code>prerender</code>/<code>ssr</code>/<code>csr</code> flags. Adapters deploy anywhere.</li><li><b>Astro</b>: content-first. Pages in <code>src/pages/</code> (<code>.astro</code>, Markdown, MDX) render to HTML with <b>zero JavaScript by default</b>. Interactive components from React, Vue, Svelte, Solid or Preact become <b>islands</b> with <code>client:load</code>, <code>client:idle</code>, <code>client:visible</code>, <code>client:media</code> or <code>client:only</code>. Content collections give typed Markdown. Server islands (<code>server:defer</code>) and on-demand rendering are opt-in.</li><li><b>Analog</b>: the meta-framework for Angular (file routes, SSR/SSG, API routes via Nitro). Angular itself also has built-in SSR and hybrid rendering.</li><li>Others: <b>SolidStart</b> (Solid), <b>Qwik City</b> (resumability: no hydration), <b>TanStack Start</b> (React, type-safe), <b>React Router framework mode</b> (formerly Remix).</li></ul><p>Decide when each island hydrates in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Astro renders every component to HTML on the server (or at build time). For an island, it also emits an <code>&lt;astro-island&gt;</code> custom element holding the component URL, its serialised props and the directive. A tiny loader script hydrates each island independently: <code>client:idle</code> waits for <code>requestIdleCallback</code>, <code>client:visible</code> for an <code>IntersectionObserver</code> hit, <code>client:media</code> for a media query. Only the islands' framework code is downloaded, and each island hydrates alone, so a slow carousel does not block a search box. SvelteKit, by contrast, hydrates the whole page (Svelte's compiled output is small), and its <code>load</code> functions run on the server for the first request and on the client (or via the server) for later navigations.</p>` },
    { heading: 'Worked example', html: `<pre><code>// SvelteKit: src/routes/products/[id]/+page.server.ts
import { error, fail } from '@sveltejs/kit';
export async function load({ params }) {
  const product = await db.product(params.id);
  if (!product) error(404, 'Not found');
  return { product };
}
export const actions = {
  review: async ({ request, params }) =&gt; {
    const text = (await request.formData()).get('text');
    if (!text) return fail(400, { missing: true });
    await db.addReview(params.id, text);
  }
};
&lt;!-- +page.svelte --&gt;
&lt;script&gt; let { data, form } = $props(); &lt;/script&gt;
&lt;h1&gt;{data.product.name}&lt;/h1&gt;
&lt;form method="POST" action="?/review" use:enhance&gt;&lt;textarea name="text" /&gt;&lt;button&gt;Send&lt;/button&gt;&lt;/form&gt;

---
// Astro: src/pages/index.astro
import Hero from '../components/Hero.astro';         // static HTML, no JS
import Search from '../components/Search.tsx';       // React
import Reviews from '../components/Reviews.vue';     // Vue
---
&lt;Hero /&gt;
&lt;Search client:load /&gt;                                &lt;!-- hydrate immediately --&gt;
&lt;Reviews client:visible productId="42" /&gt;           &lt;!-- hydrate when scrolled into view --&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>Astro powers many documentation and marketing sites (Starlight is its docs theme). SvelteKit is the default way to build Svelte apps. Analog is growing in the Angular community. Choosing: React app → Next.js, React Router framework mode or TanStack Start; Vue → Nuxt; Svelte → SvelteKit; Angular → Angular SSR or Analog; content site with little interactivity → Astro.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Building a mostly-static content site as a full SPA.</li><li>Putting <code>client:load</code> on every Astro island, losing the benefit.</li><li>Reading secrets in SvelteKit's universal <code>+page.ts</code> (runs in the browser too) instead of <code>+page.server.ts</code>.</li><li>Expecting islands to share state like one app; use a tiny shared store (nanostores) or URL state.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Pick by content vs app, and by the team's UI framework.</li><li>In Astro, default to no directive and add the lightest one that works.</li><li>In SvelteKit, keep secrets in <code>.server.ts</code> files.</li><li>Use form actions for progressive enhancement.</li></ol>` }
  ],
  recap: [
    'SvelteKit: +page/+layout files, load functions, form actions, adapters.',
    'Astro: zero JS by default, islands hydrate with client: directives.',
    'Analog brings file routing and SSR to Angular.',
    'Each island hydrates independently.',
    'Choose by content vs app and by team framework.'
  ],
  exercises: [
    {
      id: 'ska-islands', title: 'Plan island hydration',
      instructions: '<p>Write <code>planIslands(components, env)</code>. Each component is <code>{ name, directive, kb, visibleAt, media }</code> with <code>directive</code> one of <code>null</code> (static), <code>\'load\'</code>, <code>\'idle\'</code>, <code>\'visible\'</code>, <code>\'media\'</code>, <code>\'only\'</code>. <code>env</code> is <code>{ idleAt, scrolledTo, matches }</code>: the time the browser becomes idle (ms), how far the user scrolls (px), and a function <code>matches(query)</code>. Return <code>{ js, timeline }</code>: <code>js</code> is the total KB downloaded (static components cost 0), and <code>timeline</code> is a list of <code>{ name, at }</code> sorted by <code>at</code> (ties by name), where <code>at</code> is: load/only → 0; idle → <code>env.idleAt</code>; visible → the component\'s <code>visibleAt</code> if <code>visibleAt &lt;= scrolledTo</code> (as a time: use <code>visibleAt</code> itself), otherwise it never hydrates; media → 0 if <code>matches(media)</code>, otherwise never. Components that never hydrate download nothing.</p>',
      starter: `function planIslands(components, env) {
  return { js: components.reduce((s, c) => s + c.kb, 0), timeline: components.map(c => ({ name: c.name, at: 0 })) };
}

console.log(planIslands([
  { name: 'Hero', directive: null, kb: 40 },
  { name: 'Search', directive: 'load', kb: 18 },
  { name: 'Newsletter', directive: 'idle', kb: 6 },
  { name: 'Reviews', directive: 'visible', kb: 25, visibleAt: 1800 }
], { idleAt: 900, scrolledTo: 600, matches: () => false }));`,
      solution: `function planIslands(components, env) {
  const timeline = [];
  let js = 0;
  for (const c of components) {
    let at = null;
    if (c.directive === 'load' || c.directive === 'only') at = 0;
    else if (c.directive === 'idle') at = env.idleAt;
    else if (c.directive === 'visible') at = c.visibleAt <= env.scrolledTo ? c.visibleAt : null;
    else if (c.directive === 'media') at = env.matches(c.media) ? 0 : null;
    if (at === null) continue;
    js += c.kb;
    timeline.push({ name: c.name, at });
  }
  timeline.sort((a, b) => a.at - b.at || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return { js, timeline };
}

console.log(planIslands([
  { name: 'Hero', directive: null, kb: 40 },
  { name: 'Search', directive: 'load', kb: 18 },
  { name: 'Newsletter', directive: 'idle', kb: 6 },
  { name: 'Reviews', directive: 'visible', kb: 25, visibleAt: 1800 }
], { idleAt: 900, scrolledTo: 600, matches: () => false }));`,
      tests: `
        const comps = [
          { name: 'Hero', directive: null, kb: 40 },
          { name: 'Search', directive: 'load', kb: 18 },
          { name: 'Newsletter', directive: 'idle', kb: 6 },
          { name: 'Reviews', directive: 'visible', kb: 25, visibleAt: 1800 },
          { name: 'MobileMenu', directive: 'media', kb: 4, media: '(max-width: 50em)' },
          { name: 'Map', directive: 'only', kb: 60 }
        ];
        test('short visit on desktop', () => assertEqual(planIslands(comps, { idleAt: 900, scrolledTo: 600, matches: () => false }), { js: 84, timeline: [{ name: 'Map', at: 0 }, { name: 'Search', at: 0 }, { name: 'Newsletter', at: 900 }] }));
        test('scrolls far on mobile', () => assertEqual(planIslands(comps, { idleAt: 500, scrolledTo: 3000, matches: q => q === '(max-width: 50em)' }).js, 113));
        test('timeline order', () => assertEqual(planIslands(comps, { idleAt: 2000, scrolledTo: 3000, matches: () => true }).timeline.map(t => t.name), ['Map', 'MobileMenu', 'Search', 'Reviews', 'Newsletter']));
        test('static only → no js', () => assertEqual(planIslands([{ name: 'A', directive: null, kb: 10 }], { idleAt: 1, scrolledTo: 0, matches: () => false }), { js: 0, timeline: [] }));
      `,
      hint: 'Compute at per directive (null means never), skip nevers, add kb, sort by at then name.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'ska-pick', title: 'Which meta-framework?',
      instructions: '<p>Pick a sensible default for each project.</p>',
      buckets: ['Next.js', 'Nuxt', 'SvelteKit', 'Astro', 'Analog / Angular SSR'],
      items: [
        { text: 'A React team building a SaaS dashboard with SEO marketing pages', bucket: 'Next.js', why: 'React + RSC + hybrid rendering.' },
        { text: 'Product docs with a few interactive code samples', bucket: 'Astro', why: 'Content-first, islands.' },
        { text: 'A Vue team\'s e-commerce site', bucket: 'Nuxt', why: 'Vue meta-framework.' },
        { text: 'An enterprise Angular team adding SSR', bucket: 'Analog / Angular SSR', why: 'Stays in Angular.' },
        { text: 'A small team wanting minimal JS and a compiler-based framework for an app', bucket: 'SvelteKit', why: 'Svelte + full app features.' }
      ],
      hint: 'Team framework first, then content vs app.'
    }
  ],
  quiz: [
    { q: 'In SvelteKit, where should code that uses a database secret live?', options: ['+page.server.ts', '+page.ts', '+page.svelte'], answer: 0, explain: '+page.ts also runs in the browser.' },
    { q: 'Astro components without a client: directive ship:', options: ['No JavaScript', 'The whole framework', 'Only CSS-in-JS'], answer: 0, explain: 'Static HTML.' },
    { q: 'client:visible hydrates an island:', options: ['When it scrolls into view', 'Immediately', 'Never'], answer: 0, explain: 'IntersectionObserver.' },
    { q: 'Analog is a meta-framework for:', options: ['Angular', 'Vue', 'Svelte'], answer: 0, explain: 'Uses Vite and Nitro.' },
    { q: 'SvelteKit form actions are exported from:', options: ['+page.server.ts', '+layout.svelte', 'svelte.config.js'], answer: 0, explain: 'actions object.' }
  ],
  project: {
    id: 'ska-project', title: 'A fast marketing site with a few widgets',
    kind: 'decision',
    instructions: '<p>Rebuild a company site (40 pages of content, a blog, a pricing calculator, a demo-booking form, a testimonial carousel below the fold, and a chat widget) that currently ships 900 KB of JavaScript. The team knows React.</p>',
    prompts: [{ label: 'Framework and structure.', rows: 4 }, { label: 'Island plan with directives.', rows: 4 }],
    checklist: ['Astro with content collections for pages/blog.', 'React islands only for calculator, form, carousel, chat.', 'Directives: calculator load (or visible), carousel visible, chat idle, form visible.', 'Everything else static.', 'Measure JS before/after.'],
    model: '<p>Astro, static output, content collections for blog and pages, existing React components reused as islands. Pricing calculator <code>client:visible</code> (or <code>load</code> if above the fold), booking form <code>client:visible</code>, carousel <code>client:visible</code>, chat <code>client:idle</code>. Header and footer as .astro components (no JS); mobile menu with a tiny <code>client:media</code> island or CSS-only. Expected JS on a content page: ~0–30 KB instead of 900 KB.</p>',
    hint: 'Static by default, islands only where interaction is needed.'
  }
});

window.LESSONS.push({
  id: 'hosting',
  title: 'Deploying and hosting web apps',
  summary: 'Static hosting and CDNs, serverless and edge functions, long-running servers and containers, platforms like Vercel, Netlify and Cloudflare, cache headers, environment variables and preview deployments.',
  sections: [
    { heading: 'The problem', html: `<p>A meta-framework app produces a mix of outputs: static files, pre-rendered HTML, server functions for SSR and actions, and maybe edge code for redirects. Each must run somewhere, with the right caching, secrets and region. Choosing the wrong place makes the site slow, expensive or leaky.</p>${META_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Static hosting + CDN</b>: HTML, JS, CSS and images copied to edge servers worldwide (GitHub Pages, Cloudflare Pages, S3 + CloudFront, Netlify). Cheapest and fastest.</li><li><b>Serverless functions</b>: SSR and APIs run on demand per request (AWS Lambda, Vercel Functions, Netlify Functions). Scale to zero; cold starts; time limits.</li><li><b>Edge functions</b>: lightweight code at CDN locations (Cloudflare Workers, Vercel Edge, Deno Deploy). Very low latency; limited runtime APIs; far from your database unless it is distributed too.</li><li><b>Long-running servers / containers</b>: <code>node server.js</code> on a VM, Docker on Fly.io, Railway, Render, Google Cloud Run, Kubernetes. Full control, WebSockets, steady cost.</li><li><b>Platforms</b> (Vercel, Netlify, Cloudflare) read your framework's build output and wire everything automatically, including <b>preview deployments</b> for every pull request.</li><li><b>Cache headers</b>: hashed assets <code>Cache-Control: public, max-age=31536000, immutable</code>; HTML <code>s-maxage</code> + <code>stale-while-revalidate</code> at the CDN; personal pages <code>private, no-store</code>.</li><li><b>Environment variables</b>: secrets live in the platform, not in git; only variables with a public prefix (<code>NEXT_PUBLIC_</code>, <code>VITE_</code>, <code>NUXT_PUBLIC_</code>) are exposed to the browser.</li></ul><p>See where each part of a build lands in the picture, and compare latencies for a faraway user in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Frameworks write a <b>build output</b> describing routes: static files, which routes are functions, which run at the edge, and their cache rules (Next.js <code>.next/</code>, Nuxt/Nitro <code>.output/</code>, SvelteKit adapters, Vercel's Build Output API). The platform uploads static files to its CDN and deploys each function. On a request, the CDN checks its cache by URL (plus any <code>Vary</code> headers); on a miss it calls the function in a nearby region, stores the response if <code>s-maxage</code> allows, and returns it. A serverless cold start means booting a new runtime and loading your bundle, which is why big server bundles hurt latency.</p>` },
    { heading: 'Worked example', html: `<pre><code># a typical pipeline (GitHub Actions or the platform's Git integration)
git push origin feature/new-pricing
  → CI: npm ci &amp;&amp; npm run lint &amp;&amp; npm test &amp;&amp; npm run build
  → Preview: https://shop-git-feature-new-pricing.vercel.app   (comment on the PR)
merge to main
  → Production deploy, atomic switch, instant rollback available

# cache headers by kind of response
/_next/static/chunks/app-3f9a1c.js   Cache-Control: public, max-age=31536000, immutable
/products/42 (ISR)                    Cache-Control: s-maxage=300, stale-while-revalidate=86400
/account                              Cache-Control: private, no-store
/api/orders                           Cache-Control: no-store

# environment
DATABASE_URL=postgres://…          # server only
STRIPE_SECRET_KEY=sk_live_…        # server only
NEXT_PUBLIC_STRIPE_KEY=pk_live_…   # inlined into the browser bundle on purpose</code></pre>` },
    { heading: 'In real tools', html: `<p>Vercel (from the Next.js team) and Netlify specialise in frontend frameworks; Cloudflare Pages/Workers runs everything at the edge; AWS Amplify, Azure Static Web Apps and Firebase Hosting cover their clouds; Fly.io, Railway, Render and Cloud Run run containers. Self-hosting Next.js with <code>output: 'standalone'</code> in Docker is common in companies. (Deeper cloud and DevOps topics have their own courses.)</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Secrets in client-exposed variables (<code>NEXT_PUBLIC_DB_PASSWORD</code>).</li><li>Caching HTML with <code>max-age</code> in browsers, so users never see new deploys.</li><li>Edge functions querying a single-region database on every request (slower than a regional function).</li><li>No preview deployments, so changes are first seen in production.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Static where possible, functions where needed, containers for long-lived connections.</li><li>Immutable caching for hashed assets; CDN caching with SWR for HTML; no-store for personal data.</li><li>Keep secrets server-side; review public prefixes.</li><li>Preview every PR; keep rollbacks one click away.</li></ol>` }
  ],
  recap: [
    'Static + CDN for files and pre-rendered HTML.',
    'Serverless functions for SSR and APIs; edge functions for low-latency logic.',
    'Containers for long-running servers and WebSockets.',
    'Cache headers differ for hashed assets, HTML and personal pages.',
    'Only public-prefixed env vars reach the browser.'
  ],
  exercises: [
    {
      id: 'hst-headers', title: 'Choose cache headers',
      instructions: '<p>Write <code>cacheControl(res)</code> for a response description <code>{ path, kind, personal }</code> and return the <code>Cache-Control</code> value:</p><ul><li><code>personal</code> true (whatever the kind) → <code>\'private, no-store\'</code></li><li><code>kind: \'asset\'</code> and the file name has a content hash (a <code>-</code> or <code>.</code> followed by 8+ hex characters before the extension, e.g. <code>app-3f9a1c2b.js</code>) → <code>\'public, max-age=31536000, immutable\'</code>; an asset without a hash → <code>\'public, max-age=0, must-revalidate\'</code></li><li><code>kind: \'static-html\'</code> → <code>\'public, max-age=0, s-maxage=31536000\'</code></li><li><code>kind: \'isr\'</code> with <code>revalidate</code> seconds → <code>\'public, max-age=0, s-maxage=&lt;revalidate&gt;, stale-while-revalidate=86400\'</code></li><li><code>kind: \'api\'</code> or anything else → <code>\'no-store\'</code></li></ul>',
      starter: `function cacheControl(res) {
  return 'public, max-age=31536000';
}

console.log(cacheControl({ path: '/_next/static/app-3f9a1c2b.js', kind: 'asset' }));
console.log(cacheControl({ path: '/account', kind: 'isr', revalidate: 60, personal: true }));`,
      solution: `function cacheControl(res) {
  if (res.personal) return 'private, no-store';
  switch (res.kind) {
    case 'asset': {
      const file = res.path.split('/').pop();
      return /[-.][0-9a-f]{8,}\\.[a-z0-9]+$/i.test(file) ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate';
    }
    case 'static-html': return 'public, max-age=0, s-maxage=31536000';
    case 'isr': return 'public, max-age=0, s-maxage=' + res.revalidate + ', stale-while-revalidate=86400';
    default: return 'no-store';
  }
}

console.log(cacheControl({ path: '/_next/static/app-3f9a1c2b.js', kind: 'asset' }));
console.log(cacheControl({ path: '/account', kind: 'isr', revalidate: 60, personal: true }));`,
      tests: `
        test('hashed asset', () => assertEqual(cacheControl({ path: '/assets/app-3f9a1c2b.js', kind: 'asset' }), 'public, max-age=31536000, immutable'));
        test('hashed with dot', () => assertEqual(cacheControl({ path: '/assets/logo.a1b2c3d4e5.svg', kind: 'asset' }), 'public, max-age=31536000, immutable'));
        test('unhashed asset', () => assertEqual(cacheControl({ path: '/favicon.ico', kind: 'asset' }), 'public, max-age=0, must-revalidate'));
        test('isr', () => assertEqual(cacheControl({ path: '/products/1', kind: 'isr', revalidate: 300 }), 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'));
        test('static html', () => assertEqual(cacheControl({ path: '/about', kind: 'static-html' }), 'public, max-age=0, s-maxage=31536000'));
        test('personal wins', () => assertEqual(cacheControl({ path: '/account', kind: 'static-html', personal: true }), 'private, no-store'));
        test('api', () => assertEqual(cacheControl({ path: '/api/orders', kind: 'api' }), 'no-store'));
      `,
      hint: 'Check personal first; detect hashes with /[-.][0-9a-f]{8,}\\.[a-z0-9]+$/i on the file name.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'hst-where', title: 'Where should it run?',
      instructions: '<p>Choose the best place for each part of a Next.js shop.</p>',
      buckets: ['Static CDN', 'Serverless function', 'Edge function', 'Container / long-running server'],
      items: [
        { text: 'Hashed JS bundles and product images', bucket: 'Static CDN', why: 'Immutable files.' },
        { text: 'Country-based redirect to /de or /fr', bucket: 'Edge function', why: 'Fast, no database.' },
        { text: 'SSR of the account page reading the regional database', bucket: 'Serverless function', why: 'Near the database.' },
        { text: 'A WebSocket server for live order tracking', bucket: 'Container / long-running server', why: 'Long-lived connections.' },
        { text: 'Pre-rendered "About" page', bucket: 'Static CDN', why: 'Built once.' }
      ],
      hint: 'How long does it run, and what does it need nearby?'
    }
  ],
  quiz: [
    { q: 'Hashed asset files can be cached:', options: ['For a year, immutable', 'Never', 'For one minute'], answer: 0, explain: 'A new build means a new file name.' },
    { q: 'A serverless cold start is:', options: ['Booting a new runtime instance for a request', 'A cached response', 'A DNS lookup'], answer: 0, explain: 'Smaller bundles start faster.' },
    { q: 'Which variable is exposed to the browser in Next.js?', options: ['NEXT_PUBLIC_API_URL', 'DATABASE_URL', 'STRIPE_SECRET_KEY'], answer: 0, explain: 'Only public-prefixed ones.' },
    { q: 'Why can an edge function be slower than a regional one?', options: ['It may be far from a single-region database', 'Edges are always slow', 'It runs Python'], answer: 0, explain: 'Latency to data matters.' },
    { q: 'Preview deployments give you:', options: ['A live URL for every pull request', 'Faster builds', 'Free databases'], answer: 0, explain: 'Review before production.' }
  ],
  project: {
    id: 'hst-project', title: 'Deployment plan for a startup',
    kind: 'decision',
    instructions: '<p>A startup has a Next.js app (marketing pages, a logged-in dashboard, server actions, a Stripe webhook, and a small real-time feature), a PostgreSQL database in one EU region, and a team of 4. Plan hosting, caching, secrets and the release process.</p>',
    prompts: [{ label: 'Where each part runs.', rows: 5 }, { label: 'Caching, secrets and release process.', rows: 4 }],
    checklist: ['Platform (Vercel/Netlify/Cloudflare) or container (Cloud Run/Fly) with reasons.', 'Functions pinned to the DB region.', 'Real-time via a managed service or separate container.', 'Cache headers per kind; private for dashboard.', 'Secrets in platform env; preview per PR; CI checks; rollback.'],
    model: '<p>Vercel (or Netlify) for the Next.js app: static and ISR pages on the CDN, functions pinned to the EU region next to Postgres, the Stripe webhook as a route handler with signature verification. Real-time via a managed service (Ably/Pusher/Supabase Realtime) instead of a socket server. Headers: immutable assets, ISR marketing pages, dashboard private/no-store. Secrets (DB, Stripe) in the platform\'s env settings per environment; only <code>NEXT_PUBLIC_STRIPE_KEY</code> is public. Every PR gets a preview deployment after lint, typecheck and tests in CI; production deploys on merge; instant rollback. Alternative for cost control later: <code>output: \'standalone\'</code> Docker image on Cloud Run.</p>',
    hint: 'Match each part to the cheapest place that meets its needs.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Which rendering mode re-renders static pages in the background after a time limit?', options: ['ISR', 'CSR', 'SSR'], answer: 0, explain: 'Incremental static regeneration.' },
  { q: 'In the Next.js App Router, which file makes a folder a route?', options: ['page.tsx', 'layout.tsx', 'route.json'], answer: 0, explain: 'Layouts only wrap.' },
  { q: '"use client" marks:', options: ['A boundary where a module and its imports go into the browser bundle', 'A server action', 'A CSS module'], answer: 0, explain: 'Server components are the default.' },
  { q: 'Nuxt\'s useFetch avoids double fetching by:', options: ['Reusing the SSR payload on the client', 'Disabling SSR', 'Caching in localStorage'], answer: 0, explain: 'window.__NUXT__.' },
  { q: 'An Astro component with client:visible:', options: ['Hydrates when it scrolls into view', 'Never ships HTML', 'Runs only on the server'], answer: 0, explain: 'Islands architecture.' }
);

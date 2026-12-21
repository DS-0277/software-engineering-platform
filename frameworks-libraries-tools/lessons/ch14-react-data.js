// Frameworks, Libraries & Tools · Chapter 14 · React data, routing and forms (dom exercises run the real React 19)
window.LESSONS.push({
  id: 'reactrouter',
  title: 'Client routing in React: React Router and TanStack Router',
  summary: 'Routes, nested layouts with Outlet, params and search params, loaders and actions, navigation, lazy routes, and how the two main React routers compare.',
  sections: [
    { heading: 'The problem', html: `<p>React itself has no idea about URLs. A React app with several screens needs a router so each screen has a URL, back/forward work, layouts are shared, and data can load as the user navigates. Unlike Vue and Angular, React has no official router, so you choose one.</p>` },
    { heading: 'How it works', html: `<ul><li><b>React Router</b> (v7) defines routes as objects or files: <code>{ path: 'products/:id', element: &lt;Product /&gt; }</code>. Nested routes render inside a parent's <code>&lt;Outlet /&gt;</code> (shared layouts).</li><li>Hooks: <code>useParams()</code>, <code>useSearchParams()</code>, <code>useNavigate()</code>, <code>useLocation()</code>; components <code>&lt;Link to&gt;</code> and <code>&lt;NavLink&gt;</code> (active styling).</li><li><b>Loaders</b> fetch data for a route before it renders; <b>actions</b> handle form submissions (<code>&lt;Form method="post"&gt;</code>); <code>errorElement</code> catches route errors.</li><li>In "framework mode" React Router v7 is the successor of Remix (file routes, SSR; Chapter 15).</li><li><b>TanStack Router</b> is fully type-safe: params and search params are validated and typed, links to non-existent routes fail to compile, and search params can hold typed state (filters, pagination).</li><li>Lazy routes: <code>lazy: () =&gt; import('./Admin')</code>.</li></ul><p>Try the route matcher in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>A client router listens to the History API (<code>pushState</code> and <code>popstate</code>), keeps the current location in React state (via <code>useSyncExternalStore</code>), and matches it against the route tree, ranking routes by specificity (static segments beat dynamic, dynamic beat splats). The result is a list of matched routes from root to leaf; each level renders its element and passes the next match to its <code>&lt;Outlet&gt;</code> through context. With loaders, the router starts all matched loaders in parallel as soon as navigation begins, avoiding waterfalls where a parent must render before a child can start fetching.</p>` },
    { heading: 'Worked example', html: `<pre><code>// React Router (data mode)
const router = createBrowserRouter([
  { path: '/', element: &lt;Shell /&gt;, errorElement: &lt;Oops /&gt;, children: [
    { index: true, element: &lt;Home /&gt; },
    { path: 'products', element: &lt;ProductList /&gt;, loader: () =&gt; api.products() },
    { path: 'products/:id', element: &lt;ProductPage /&gt;,
      loader: ({ params }) =&gt; api.product(params.id) },
    { path: 'admin', lazy: () =&gt; import('./admin/route') }
  ] }
]);
createRoot(el).render(&lt;RouterProvider router={router} /&gt;);

function Shell() {
  return &lt;&gt;&lt;nav&gt;&lt;NavLink to="/products"&gt;Products&lt;/NavLink&gt;&lt;/nav&gt;&lt;main&gt;&lt;Outlet /&gt;&lt;/main&gt;&lt;/&gt;;
}
function ProductPage() {
  const product = useLoaderData();                // already loaded
  const [search, setSearch] = useSearchParams();  // ?tab=reviews
  return &lt;h1&gt;{product.name}&lt;/h1&gt;;
}

// TanStack Router: typed search params
export const Route = createFileRoute('/products/')({
  validateSearch: z.object({ page: z.number().default(1), sort: z.enum(['price', 'name']).default('name') })
});</code></pre>` },
    { heading: 'In real tools', html: `<p>React Router is the most used React router (and the routing layer of Remix/React Router framework mode). TanStack Router is popular for type-safe SPAs and powers TanStack Start. Next.js has its own file-based App Router (Chapter 15) and does not use either. Wouter is a tiny alternative for small apps.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Using <code>&lt;a href&gt;</code> for internal links (full page reload) instead of <code>&lt;Link&gt;</code>.</li><li>Keeping filters and pagination only in state, so URLs cannot be shared; put them in search params.</li><li>Fetching in <code>useEffect</code> in nested components, creating request waterfalls.</li><li>Forgetting the server must serve index.html for all SPA routes.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Nested routes for shared layouts.</li><li>Shareable state (filters, tabs, page) in the URL.</li><li>Load data at the route level (loaders or a query library).</li><li>Lazy-load heavy routes; add an error element per area.</li></ol>` }
  ],
  recap: [
    'React needs a router library; React Router and TanStack Router lead.',
    'Nested routes render into Outlet for shared layouts.',
    'Params and search params come from hooks; keep shareable state in the URL.',
    'Loaders fetch in parallel during navigation; actions handle forms.',
    'TanStack Router adds full type safety.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'rr-mini', title: 'A mini router in real React',
      instructions: '<p>Write <code>matchPath(pattern, path)</code> returning a params object or <code>null</code> (segments split on <code>/</code>; <code>:name</code> captures; lengths must match). Then finish <code>App</code>: it keeps <code>path</code> in state (start at <code>/</code>), renders a <code>&lt;nav&gt;</code> with <code>&lt;Link to="/"&gt;</code> and <code>&lt;Link to="/products/42"&gt;</code>, and a <code>&lt;main&gt;</code> showing the first matching route from <code>routes</code> (render <code>route.render(params)</code>), or <code>&lt;p&gt;Not found&lt;/p&gt;</code>. <code>Link</code> renders an <code>&lt;a href&gt;</code> whose click calls <code>preventDefault()</code> and navigates.</p>',
      html: '<div id="root"></div>',
      starter: `import { createContext, useContext, useState } from 'react';

function matchPath(pattern, path) {
  return pattern === path ? {} : null;
}

const NavContext = createContext(() => {});

function Link({ to, children }) {
  return <a href={to}>{children}</a>;
}

const routes = [
  { pattern: '/', render: () => <h1>Home</h1> },
  { pattern: '/products/:id', render: p => <h1>Product {p.id}</h1> }
];

function App() {
  return <main><h1>Home</h1></main>;
}

mount(<App />);`,
      solution: `import { createContext, useContext, useState } from 'react';

function matchPath(pattern, path) {
  const a = pattern.split('/').filter(Boolean), b = path.split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

const NavContext = createContext(() => {});

function Link({ to, children }) {
  const navigate = useContext(NavContext);
  return <a href={to} onClick={e => { e.preventDefault(); navigate(to); }}>{children}</a>;
}

const routes = [
  { pattern: '/', render: () => <h1>Home</h1> },
  { pattern: '/products/:id', render: p => <h1>Product {p.id}</h1> }
];

function App() {
  const [path, setPath] = useState('/');
  let page = <p>Not found</p>;
  for (const r of routes) {
    const params = matchPath(r.pattern, path);
    if (params) { page = r.render(params); break; }
  }
  return (
    <NavContext.Provider value={setPath}>
      <nav><Link to="/">Home</Link> <Link to="/products/42">Mug</Link> <Link to="/nope">Broken</Link></nav>
      <main>{page}</main>
    </NavContext.Provider>
  );
}

mount(<App />);`,
      tests: `
        test('matchPath', () => { assertEqual(matchPath('/products/:id', '/products/42'), { id: '42' }); assertEqual(matchPath('/products/:id', '/products'), null); assertEqual(matchPath('/', '/'), {}); assertEqual(matchPath('/a/:x/b', '/a/1/c'), null); });
        test('starts at home', () => assertEqual(doc.querySelector('main h1').textContent, 'Home'));
        test('link navigates without reload', () => { const a = [...doc.querySelectorAll('nav a')].find(x => x.getAttribute('href') === '/products/42'); click(a); assertEqual(doc.querySelector('main h1').textContent, 'Product 42'); });
        test('not found', () => { const a = [...doc.querySelectorAll('nav a')].find(x => x.getAttribute('href') === '/nope'); if (a) { click(a); assertEqual(doc.querySelector('main').textContent, 'Not found'); } else assert(false, 'Add a link to /nope'); });
      `,
      hint: 'matchPath compares segment by segment; Link reads navigate from context; App loops over routes with matchPath(r.pattern, path).'
    },
    {
      kind: 'scenario', type: 'sort', id: 'rr-where', title: 'URL or state?',
      instructions: '<p>Where should each piece of UI state live in a product catalogue?</p>',
      buckets: ['Path param', 'Search param', 'Component state'],
      items: [
        { text: 'Which product is being viewed', bucket: 'Path param', why: '/products/:id identifies the resource.' },
        { text: 'The current page of results', bucket: 'Search param', why: '?page=3 is shareable.' },
        { text: 'Active filters (colour, price range)', bucket: 'Search param', why: 'Share and bookmark.' },
        { text: 'Whether the image zoom overlay is open', bucket: 'Component state', why: 'Ephemeral UI.' },
        { text: 'Text being typed before pressing search', bucket: 'Component state', why: 'Commit to the URL on submit.' }
      ],
      hint: 'Would someone want to share or bookmark it?'
    }
  ],
  quiz: [
    { q: 'Nested routes render their children into:', options: ['<Outlet />', '<Slot />', '<RouterView />'], answer: 0, explain: 'RouterView is Vue.' },
    { q: 'Why use <Link> instead of <a href> for internal links?', options: ['It navigates without a full page reload', 'It is required for SEO', 'It styles the link'], answer: 0, explain: 'pushState + re-render.' },
    { q: 'Route loaders help by:', options: ['Starting data fetches in parallel when navigation begins', 'Caching CSS', 'Replacing state'], answer: 0, explain: 'No render-then-fetch waterfalls.' },
    { q: 'TanStack Router\'s main selling point is:', options: ['Type-safe params, search params and links', 'It is the official React router', 'It renders on the server only'], answer: 0, explain: 'Validation + inference.' },
    { q: 'Filters belong in search params because:', options: ['URLs become shareable and survive refresh', 'State is slower', 'React requires it'], answer: 0, explain: '?color=oak&page=2.' }
  ],
  project: {
    id: 'rr-project', title: 'Route tree for a SaaS dashboard',
    kind: 'decision',
    instructions: '<p>Design routes for a SaaS dashboard: login, a workspace switcher, per-workspace pages (overview, projects list with filters, project detail with tabs, settings with sub-pages for members and billing), a 404, and an error page per area.</p>',
    prompts: [{ label: 'Route tree with layouts.', rows: 8 }, { label: 'Data loading and lazy loading.', rows: 3 }],
    checklist: ['/w/:workspaceId layout with Outlet.', 'Filters and tabs in search params.', 'Loaders or queries at route level.', 'Lazy settings/billing.', 'errorElement per area; catch-all 404.'],
    model: '<pre>/login\n/ → redirect to last workspace\n/w/:workspaceId            WorkspaceLayout (sidebar, Outlet)  errorElement\n   index                   Overview\n   projects                Projects   ?status=&amp;owner=&amp;page=\n   projects/:projectId     Project    ?tab=board|files|activity\n   settings                SettingsLayout (lazy)\n      members | billing (lazy)\n*                          NotFound</pre><p>Loaders (or TanStack Query prefetch in loaders) fetch workspace, projects and project in parallel; the workspace loader redirects to /login on 401.</p>',
    hint: 'Layouts as parents, shareable state in the URL.'
  }
});

window.LESSONS.push({
  id: 'appstate',
  title: 'Client state libraries: Redux Toolkit, Zustand and Jotai',
  summary: 'When React state and context are not enough, the three main styles of global client state: a single Redux store, small Zustand stores with selectors, and Jotai atoms; and how selectors avoid wasted renders.',
  sections: [
    { heading: 'The problem', html: `<p>A shopping app keeps the cart, the user's preferences, a multi-step checkout and a UI theme in React context. Every time the cart changes, every component reading the context re-renders, including the header, the footer and 200 product cards. Context passes values; it is not optimised for frequently changing shared state.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Redux Toolkit (RTK)</b>: one store; <code>createSlice</code> generates actions and a reducer (with Immer, so "mutating" code produces immutable updates); <code>useSelector</code> subscribes to a slice; <code>useDispatch</code> sends actions; Redux DevTools time-travel; RTK Query for server data.</li><li><b>Zustand</b>: <code>const useCart = create(set =&gt; ({ items: [], add: p =&gt; set(s =&gt; ({ items: [...s.items, p] })) }))</code>; components call <code>useCart(s =&gt; s.items.length)</code> and re-render only when that selected value changes. No provider needed. About 1 KB.</li><li><b>Jotai</b>: state as small <b>atoms</b> (<code>const countAtom = atom(0)</code>) combined into derived atoms; components use <code>useAtom(countAtom)</code>. Good for many independent pieces of state.</li><li>Also: MobX (observable objects), Valtio (proxies), XState (state machines), and React's own <code>useReducer</code> + context for small cases.</li></ul><p>The widget counts renders with context versus a store with selectors.</p>` },
    { heading: 'Under the hood', html: `<p>These libraries keep state <i>outside</i> React and let components subscribe. React 18 added <code>useSyncExternalStore(subscribe, getSnapshot)</code> for exactly this: the hook calls <code>getSnapshot</code> (often <code>selector(store.getState())</code>) and re-renders the component only when the result changes by <code>Object.is</code>. That is why returning a new object from a selector on every call (<code>s =&gt; ({ a: s.a, b: s.b })</code>) causes renders on every update (Zustand offers <code>useShallow</code> for that). Context, by contrast, re-renders every consumer whenever the provided value changes.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Zustand
export const useCart = create((set, get) =&gt; ({
  items: [],
  add: (p) =&gt; set(s =&gt; ({ items: addOrIncrement(s.items, p) })),
  clear: () =&gt; set({ items: [] }),
  total: () =&gt; get().items.reduce((t, i) =&gt; t + i.qty * i.price, 0)
}));
function CartBadge() { const n = useCart(s =&gt; s.items.length); return &lt;b&gt;{n}&lt;/b&gt;; }   // re-renders only when n changes

// Redux Toolkit
const cartSlice = createSlice({
  name: 'cart', initialState: { items: [] },
  reducers: { added(state, action) { state.items.push(action.payload); } }   // Immer makes this immutable
});
const store = configureStore({ reducer: { cart: cartSlice.reducer } });
const count = useSelector(s =&gt; s.cart.items.length);
dispatch(cartSlice.actions.added(product));

// Jotai
const itemsAtom = atom([]);
const countAtom = atom(get =&gt; get(itemsAtom).length);</code></pre>` },
    { heading: 'In real tools', html: `<p>Redux (with RTK) remains common in large, older codebases and teams that value strict patterns and DevTools. Zustand has become the most popular lightweight choice for new apps. Jotai suits apps with lots of fine-grained independent state (editors, design tools). Many apps need very little global client state once server data moves to TanStack Query (next lesson).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Putting server data (lists from the API) into Redux by hand instead of a query cache.</li><li>Selecting the whole store (<code>useCart()</code>) and re-rendering on every change.</li><li>Selectors returning new objects or arrays every time.</li><li>Global state for things only one component needs.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Start with component state; lift; then add a store when many distant components share changing state.</li><li>Select the smallest value you need.</li><li>Keep server state in a query library.</li><li>Pick one store style per app.</li></ol>` }
  ],
  recap: [
    'Context re-renders every consumer on change; stores with selectors re-render only affected ones.',
    'Redux Toolkit: one store, slices, Immer, DevTools.',
    'Zustand: tiny hooks-based stores with selectors.',
    'Jotai: atoms and derived atoms.',
    'useSyncExternalStore powers all of them.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'ast-zustand', title: 'Build a mini Zustand with real React',
      instructions: '<p>Write <code>create(init)</code>: it builds a store (<code>state = init(set, get)</code>, a set of listeners, <code>set(partialOrFn)</code> merging into state and notifying, <code>get()</code>) and returns a hook <code>useStore(selector = s =&gt; s)</code> implemented with React\'s <code>useSyncExternalStore</code>. Also attach <code>useStore.getState</code>. The demo counts renders: the <code>Badge</code> selects only the count and must <b>not</b> re-render when only <code>theme</code> changes.</p>',
      html: '<div id="root"></div>',
      starter: `import { useSyncExternalStore, useState } from 'react';

function create(init) {
  let state;
  return function useStore(selector = s => s) {
    return selector(state);
  };
}

window.renders = { badge: 0 };
const useShop = create((set, get) => ({
  count: 0, theme: 'oak',
  add: () => set(s => ({ count: s.count + 1 })),
  toggleTheme: () => set({ theme: get().theme === 'oak' ? 'fjord' : 'oak' })
}));

function Badge() { window.renders.badge++; const n = useShop(s => s.count); return <b className="badge">{n}</b>; }
function Controls() { const add = useShop(s => s.add), toggle = useShop(s => s.toggleTheme); return <><button className="add" onClick={add}>Add</button><button className="theme" onClick={toggle}>Theme</button></>; }

mount(<><Badge /><Controls /></>);`,
      solution: `import { useSyncExternalStore, useState } from 'react';

function create(init) {
  const listeners = new Set();
  let state;
  const get = () => state;
  const set = partial => {
    const next = typeof partial === 'function' ? partial(state) : partial;
    state = { ...state, ...next };
    listeners.forEach(l => l());
  };
  state = init(set, get);
  const subscribe = l => { listeners.add(l); return () => listeners.delete(l); };
  function useStore(selector = s => s) {
    return useSyncExternalStore(subscribe, () => selector(state));
  }
  useStore.getState = get;
  return useStore;
}

window.renders = { badge: 0 };
const useShop = create((set, get) => ({
  count: 0, theme: 'oak',
  add: () => set(s => ({ count: s.count + 1 })),
  toggleTheme: () => set({ theme: get().theme === 'oak' ? 'fjord' : 'oak' })
}));

function Badge() { window.renders.badge++; const n = useShop(s => s.count); return <b className="badge">{n}</b>; }
function Controls() { const add = useShop(s => s.add), toggle = useShop(s => s.toggleTheme); return <><button className="add" onClick={add}>Add</button><button className="theme" onClick={toggle}>Theme</button></>; }

mount(<><Badge /><Controls /></>);`,
      tests: `
        test('add updates the badge', () => { click(doc.querySelector('.add')); click(doc.querySelector('.add')); assertEqual(doc.querySelector('.badge').textContent, '2'); });
        test('getState', () => assertEqual(useShop.getState().count, 2));
        test('unrelated change does not re-render the badge', () => { const before = window.renders.badge; click(doc.querySelector('.theme')); assertEqual(useShop.getState().theme, 'fjord'); assertEqual(window.renders.badge, before, 'Badge selected only count, so a theme change should not re-render it.'); });
      `,
      hint: 'useSyncExternalStore(subscribe, () => selector(state)); set merges and calls every listener.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ast-selector', title: 'Renders on every update',
      instructions: '<p>A component does <code>const { name, email } = useStore(s =&gt; ({ name: s.user.name, email: s.user.email }))</code>. The Profiler shows it re-rendering on <i>every</i> store change, even unrelated ones. Why?</p>',
      options: [
        { text: 'The selector returns a new object each time, so Object.is says "changed"; select fields separately or use useShallow', why: 'Reference equality on a fresh object always fails.' },
        { text: 'Zustand always re-renders everything', why: 'It re-renders only when the selected value changes.' },
        { text: 'The user object is too large', why: 'Size is not the problem.' },
        { text: 'It needs React.memo', why: 'The re-render is triggered by the store subscription itself.' }
      ],
      answer: 0,
      hint: 'How is "changed" decided?'
    }
  ],
  quiz: [
    { q: 'Why can context cause many re-renders?', options: ['Every consumer re-renders when the provided value changes', 'It is slow to read', 'It copies state'], answer: 0, explain: 'No selector-level subscription.' },
    { q: 'Redux Toolkit lets you write state.items.push(x) in reducers because:', options: ['Immer turns mutations into immutable updates', 'Redux allows mutation', 'It is a bug'], answer: 0, explain: 'createSlice uses Immer.' },
    { q: 'A Zustand component re-renders when:', options: ['Its selected value changes', 'Any state changes', 'Never'], answer: 0, explain: 'Object.is on the selection.' },
    { q: 'Jotai models state as:', options: ['Atoms and derived atoms', 'One reducer', 'Classes'], answer: 0, explain: 'Bottom-up.' },
    { q: 'Which React hook do external stores use?', options: ['useSyncExternalStore', 'useEffect', 'useId'], answer: 0, explain: 'Tear-free subscriptions.' }
  ],
  project: {
    id: 'ast-project', title: 'Reduce a Redux app',
    kind: 'decision',
    instructions: '<p>A 2019 React app has a Redux store with 14 slices: 9 of them cache API data (products, orders, users...) with hand-written loading/error flags; the rest hold cart, auth session, UI theme, a checkout wizard and notification toasts. Plan a modernisation.</p>',
    prompts: [{ label: 'What moves where.', rows: 6 }, { label: 'Migration order and risks.', rows: 3 }],
    checklist: ['API slices → TanStack Query (or RTK Query).', 'Cart and session → a small store (Zustand or slimmer RTK).', 'Theme → context or CSS variables.', 'Checkout wizard → component/route state or a state machine.', 'Migrate one feature at a time with tests.'],
    model: '<p>Move the 9 API slices to TanStack Query (or RTK Query if staying on Redux): delete hand-written loading flags and thunks. Keep cart and session in a store: either a slimmed RTK store or Zustand. Theme becomes CSS variables plus a tiny context. Checkout wizard: route-level state (steps as routes) or an XState machine. Toasts: a small Zustand store. Order: start with read-only product lists, then orders, then mutations; keep both systems during migration; remove Redux only when the last slice is gone.</p>',
    hint: 'Most "global state" is really server state.'
  }
});

window.LESSONS.push({
  id: 'serverstate',
  title: 'Server state: TanStack Query and SWR',
  summary: 'Why data from an API is different from client state, how query libraries cache by key, deduplicate, revalidate stale data, retry, paginate, and update optimistically with mutations.',
  sections: [
    { heading: 'The problem', html: `<p>Fetching in <code>useEffect</code> seems simple until you need: a loading and error state, no duplicate requests when three components need the same user, showing cached data instantly when returning to a page, refreshing stale data when the tab regains focus, retrying on flaky networks, cancelling outdated requests, and updating the list after a mutation. Every team re-implements these badly. Query libraries solve them once.</p>` },
    { heading: 'How it works', html: `<ul><li><code>useQuery({ queryKey: ['product', id], queryFn: () =&gt; api.product(id) })</code> returns <code>{ data, isPending, isError, error, isFetching }</code>.</li><li>Data is cached by <b>key</b>. Same key → same cache entry → one request shared by all components.</li><li><b>Stale-while-revalidate</b>: cached data is shown immediately; if it is older than <code>staleTime</code>, a background refetch updates it. Refetch triggers: mount, window focus, reconnect, interval.</li><li>Unused data is garbage-collected after <code>gcTime</code> (default 5 minutes).</li><li><code>useMutation</code> for writes; on success, <code>queryClient.invalidateQueries({ queryKey: ['products'] })</code> refetches affected lists. <b>Optimistic updates</b> change the cache first and roll back on error.</li><li>Extras: retries with backoff, pagination and infinite queries, prefetching, Suspense support, DevTools.</li><li><b>SWR</b> (Vercel) is a smaller library with the same core idea: <code>useSWR(key, fetcher)</code>.</li></ul><p>Follow a query through its life in the workflow, and play with a cache in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>A <code>QueryClient</code> holds a <code>QueryCache</code>: a map from hashed keys to Query objects. Each Query stores data, error, status, <code>dataUpdatedAt</code> and the list of observers (components using it). When an observer mounts, the query fetches if it has no data or the data is stale; concurrent fetches for the same key share one promise (deduplication). Observers are notified through a subscription (again <code>useSyncExternalStore</code>) and only re-render for the properties they read (tracked results). When the last observer unmounts, a gc timer starts. Invalidation marks queries stale and refetches active ones.</p>` },
    { heading: 'Worked example', html: `<pre><code>function useProduct(id) {
  return useQuery({ queryKey: ['product', id], queryFn: () =&gt; api.product(id), staleTime: 60_000 });
}

function ProductPage({ id }) {
  const { data, isPending, error } = useProduct(id);
  if (isPending) return &lt;Skeleton /&gt;;
  if (error) return &lt;ErrorBox error={error} /&gt;;
  return &lt;h1&gt;{data.name}&lt;/h1&gt;;
}

function useRenameProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }) =&gt; api.rename(id, name),
    onMutate: async ({ id, name }) =&gt; {                       // optimistic
      await qc.cancelQueries({ queryKey: ['product', id] });
      const prev = qc.getQueryData(['product', id]);
      qc.setQueryData(['product', id], old =&gt; ({ ...old, name }));
      return { prev };
    },
    onError: (_e, { id }, ctx) =&gt; qc.setQueryData(['product', id], ctx.prev),   // roll back
    onSettled: (_d, _e, { id }) =&gt; qc.invalidateQueries({ queryKey: ['product', id] })
  });
}</code></pre>` },
    { heading: 'In real tools', html: `<p>TanStack Query exists for React, Vue, Svelte, Solid and Angular. SWR is common in Next.js apps. RTK Query is the Redux equivalent; Apollo Client and urql cache GraphQL data. In Next.js App Router and React Router loaders, some fetching moves to the server (Chapter 15), but query libraries remain the norm for client-side interactivity.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Keys that do not include every variable the query depends on (<code>['products']</code> for a filtered list), so filters show stale data.</li><li>Copying query data into <code>useState</code> and losing updates.</li><li>Forgetting to invalidate after mutations.</li><li><code>staleTime: 0</code> everywhere, causing refetch storms on focus.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Put all inputs in the query key: <code>['products', { category, page }]</code>.</li><li>Wrap queries in custom hooks per resource.</li><li>Set sensible <code>staleTime</code> per kind of data.</li><li>Invalidate or update the cache after every mutation; optimistic only where rollback is clear.</li></ol>` }
  ],
  recap: [
    'Server state is cached by key and shared across components.',
    'Stale-while-revalidate: show cache, refresh in the background.',
    'Requests are deduplicated, retried and garbage-collected.',
    'Mutations invalidate or optimistically update the cache.',
    'All variables belong in the query key.'
  ],
  exercises: [
    {
      id: 'sq-cache', title: 'A tiny query cache',
      instructions: '<p>Write <code>createQueryClient({ staleTime, now })</code> (<code>now</code> is a clock function for testing) with:</p><ul><li><code>fetchQuery(key, fn)</code>: returns cached data if fresh (younger than <code>staleTime</code>); otherwise calls <code>fn()</code>. Concurrent calls for the same key while a fetch is in flight share the same promise (deduplication). Keys are arrays; compare them with <code>JSON.stringify</code>.</li><li><code>getQueryData(key)</code> and <code>setQueryData(key, data)</code>.</li><li><code>invalidate(prefix)</code>: marks every query whose key starts with the prefix array as stale.</li></ul>',
      starter: `function createQueryClient({ staleTime = 0, now = Date.now } = {}) {
  return {
    fetchQuery(key, fn) { return fn(); },
    getQueryData(key) {},
    setQueryData(key, data) {},
    invalidate(prefix) {}
  };
}

let t = 0, calls = 0;
const qc = createQueryClient({ staleTime: 1000, now: () => t });
const fn = async () => { calls++; return { name: 'Mug' }; };
Promise.all([qc.fetchQuery(['product', 1], fn), qc.fetchQuery(['product', 1], fn)]).then(() => console.log('calls', calls)); // 1`,
      solution: `function createQueryClient({ staleTime = 0, now = Date.now } = {}) {
  const cache = new Map();   // hash -> { key, data, updatedAt, stale, promise }
  const h = k => JSON.stringify(k);
  return {
    fetchQuery(key, fn) {
      const id = h(key);
      const e = cache.get(id);
      if (e && e.promise) return e.promise;
      if (e && 'data' in e && !e.stale && now() - e.updatedAt < staleTime) return Promise.resolve(e.data);
      const entry = e || { key };
      cache.set(id, entry);
      entry.promise = Promise.resolve().then(fn).then(
        data => { entry.data = data; entry.updatedAt = now(); entry.stale = false; entry.promise = null; return data; },
        err => { entry.promise = null; throw err; }
      );
      return entry.promise;
    },
    getQueryData(key) { const e = cache.get(h(key)); return e ? e.data : undefined; },
    setQueryData(key, data) { const id = h(key); const e = cache.get(id) || { key }; e.data = data; e.updatedAt = now(); e.stale = false; cache.set(id, e); },
    invalidate(prefix) {
      for (const e of cache.values()) if (prefix.every((p, i) => JSON.stringify(e.key[i]) === JSON.stringify(p))) e.stale = true;
    }
  };
}

let t = 0, calls = 0;
const qc = createQueryClient({ staleTime: 1000, now: () => t });
const fn = async () => { calls++; return { name: 'Mug' }; };
Promise.all([qc.fetchQuery(['product', 1], fn), qc.fetchQuery(['product', 1], fn)]).then(() => console.log('calls', calls)); // 1`,
      tests: `
        test('dedupes concurrent fetches', async () => { let n = 0; const c = createQueryClient({ staleTime: 1000, now: () => 0 }); const f = async () => { n++; return 1; }; await Promise.all([c.fetchQuery(['a'], f), c.fetchQuery(['a'], f), c.fetchQuery(['a'], f)]); assertEqual(n, 1); });
        test('fresh data served from cache, stale refetched', async () => { let t = 0, n = 0; const c = createQueryClient({ staleTime: 100, now: () => t }); const f = async () => ++n; await c.fetchQuery(['x'], f); t = 50; assertEqual(await c.fetchQuery(['x'], f), 1); t = 200; assertEqual(await c.fetchQuery(['x'], f), 2); });
        test('set/get', () => { const c = createQueryClient(); c.setQueryData(['p', 1], { name: 'Lamp' }); assertEqual(c.getQueryData(['p', 1]), { name: 'Lamp' }); assertEqual(c.getQueryData(['p', 2]), undefined); });
        test('invalidate by prefix', async () => { let n = 0; const c = createQueryClient({ staleTime: 1e9, now: () => 0 }); const f = async () => ++n; await c.fetchQuery(['products', { page: 1 }], f); await c.fetchQuery(['user'], f); c.invalidate(['products']); await c.fetchQuery(['products', { page: 1 }], f); await c.fetchQuery(['user'], f); assertEqual(n, 3); });
      `,
      hint: 'Store { data, updatedAt, stale, promise } per JSON key; reuse an in-flight promise; compare prefix items with JSON.stringify.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'sq-key', title: 'Filters show the wrong products',
      instructions: '<p><code>useQuery({ queryKey: [\'products\'], queryFn: () =&gt; api.products({ category }) })</code>. Switching category from "lamps" to "bowls" keeps showing lamps until a refresh. Why?</p>',
      options: [
        { text: 'category is not in the key, so both categories share one cache entry; use [\'products\', { category }]', why: 'The key must include every input.' },
        { text: 'staleTime is too high', why: 'Even with 0, the same key is reused.' },
        { text: 'The API is caching', why: 'The request is not even repeated.' },
        { text: 'Use useEffect instead', why: 'Goes back to hand-made fetching.' }
      ],
      answer: 0,
      hint: 'What identifies a cache entry?'
    }
  ],
  quiz: [
    { q: 'Stale-while-revalidate means:', options: ['Show cached data now, refresh it in the background', 'Never cache', 'Block until fresh'], answer: 0, explain: 'Fast and eventually fresh.' },
    { q: 'Two components call useQuery with the same key at the same time:', options: ['One request is made and shared', 'Two requests', 'An error'], answer: 0, explain: 'Deduplication.' },
    { q: 'After a successful mutation you usually:', options: ['Invalidate (or update) the affected queries', 'Reload the page', 'Do nothing'], answer: 0, explain: 'Keeps lists in sync.' },
    { q: 'An optimistic update must:', options: ['Roll back on error', 'Never be shown', 'Skip the server'], answer: 0, explain: 'Keep the previous data.' },
    { q: 'gcTime controls:', options: ['How long unused cached data is kept', 'Retry delay', 'Network timeout'], answer: 0, explain: 'Default 5 minutes.' }
  ],
  project: {
    id: 'sq-project', title: 'Data layer for a task board',
    kind: 'decision',
    instructions: '<p>Plan the data layer of a Trello-like board: boards list, a board with columns and cards, card details, moving cards by drag-and-drop (must feel instant), comments, and other users\' changes appearing within a few seconds.</p>',
    prompts: [{ label: 'Query keys and staleTime.', rows: 4 }, { label: 'Mutations and freshness.', rows: 4 }],
    checklist: ['Keys: [boards], [board, id], [card, id], [comments, cardId].', 'Optimistic card moves with rollback.', 'Invalidate board after mutations.', 'Freshness: refetch on focus + polling or WebSocket-triggered invalidation.', 'Prefetch card details on hover.'],
    model: '<p>Keys: <code>[\'boards\']</code> (staleTime 5 min), <code>[\'board\', id]</code> (30 s), <code>[\'card\', id]</code>, <code>[\'comments\', cardId]</code>. Move card: <code>useMutation</code> with <code>onMutate</code> moving the card in the <code>[\'board\', id]</code> cache, rollback in <code>onError</code>, invalidate on settle. Other users\' changes: WebSocket events call <code>invalidateQueries([\'board\', id])</code> (lesson 14.5); fallback <code>refetchInterval: 15000</code>. Prefetch <code>[\'card\', id]</code> on card hover.</p>',
    hint: 'Keys per resource, optimistic moves, events trigger invalidation.'
  }
});

window.LESSONS.push({
  id: 'formsval',
  title: 'Forms and validation in React: React Hook Form and Zod',
  summary: 'Controlled versus uncontrolled inputs, React Hook Form\'s register/handleSubmit/errors, schema validation with Zod shared between client and server, and React 19 form actions.',
  sections: [
    { heading: 'The problem', html: `<p>A checkout form with 20 fields written with one <code>useState</code> per field re-renders the whole form on every keystroke, duplicates validation rules in three places, and the server validates differently from the client. Form libraries plus a schema fix all three.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Controlled</b> inputs keep the value in React state (<code>value</code> + <code>onChange</code>); <b>uncontrolled</b> inputs keep it in the DOM and are read on submit (refs or FormData).</li><li><b>React Hook Form (RHF)</b> registers mostly uncontrolled inputs: <code>{...register('email')}</code>, validates on submit/blur/change as configured, and exposes <code>formState.errors</code>, <code>isSubmitting</code>, <code>isDirty</code>. Typing does not re-render the whole form.</li><li><b>Zod</b> describes data shapes: <code>z.object({ email: z.string().email(), age: z.number().min(18) })</code>; <code>schema.safeParse(data)</code> returns typed data or errors; <code>z.infer&lt;typeof schema&gt;</code> gives the TypeScript type.</li><li><code>zodResolver(schema)</code> plugs Zod into RHF; the <b>same schema</b> validates on the server (Express, Next.js server actions, tRPC).</li><li><b>React 19</b>: <code>&lt;form action={fn}&gt;</code>, <code>useActionState</code> and <code>useFormStatus</code> handle submission and pending state natively.</li></ul><p>Type into the form in the widget: errors come from a Zod-style schema.</p>` },
    { heading: 'Under the hood', html: `<p>RHF stores values in refs and its own form state object, subscribing components only to the parts of state they read (a proxy tracks which <code>formState</code> fields you access). <code>register</code> returns <code>{ name, ref, onChange, onBlur }</code> to attach to the input. On submit, it collects values, runs the resolver (Zod parse), maps issues to field paths, focuses the first invalid field, and calls your handler only with valid, typed data. Zod schemas are plain objects that walk the input and collect issues with paths (<code>['address', 'postcode']</code>).</p>` },
    { heading: 'Worked example', html: `<pre><code>// shared/schemas.ts  (used by client AND server)
export const signupSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'At least 8 characters').regex(/\\d/, 'Include a number'),
  confirm: z.string()
}).refine(d =&gt; d.password === d.confirm, { path: ['confirm'], message: 'Passwords do not match' });
export type Signup = z.infer&lt;typeof signupSchema&gt;;

// SignupForm.tsx
const { register, handleSubmit, formState: { errors, isSubmitting } } =
  useForm&lt;Signup&gt;({ resolver: zodResolver(signupSchema), mode: 'onBlur' });
return (
  &lt;form onSubmit={handleSubmit(data =&gt; api.signup(data))} noValidate&gt;
    &lt;label&gt;Email &lt;input {...register('email')} aria-invalid={!!errors.email} /&gt;&lt;/label&gt;
    {errors.email &amp;&amp; &lt;p role="alert"&gt;{errors.email.message}&lt;/p&gt;}
    ...
    &lt;button disabled={isSubmitting}&gt;Sign up&lt;/button&gt;
  &lt;/form&gt;
);

// server: the same schema
app.post('/signup', (req, res) =&gt; {
  const r = signupSchema.safeParse(req.body);
  if (!r.success) return res.status(400).json(r.error.flatten());
});</code></pre>` },
    { heading: 'In real tools', html: `<p>React Hook Form is the most used React form library; TanStack Form and Formik are alternatives. Zod is the most popular TypeScript schema library; Valibot and ArkType are smaller/faster alternatives; Yup is older. Conform targets progressive enhancement with server actions. Vue uses VeeValidate (also with Zod), Angular its own reactive forms (Chapter 11).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Validation only on the client.</li><li>Different rules on client and server.</li><li>Showing errors on every keystroke from the first character.</li><li>Errors not linked to inputs for screen readers (<code>aria-invalid</code>, <code>aria-describedby</code>).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One schema per form, shared with the server.</li><li>Infer TypeScript types from the schema.</li><li>Validate on blur and on submit; re-validate on change after the first error.</li><li>Announce errors accessibly and focus the first invalid field.</li></ol>` }
  ],
  recap: [
    'Controlled inputs live in state; uncontrolled inputs live in the DOM.',
    'React Hook Form avoids re-rendering the whole form on each keystroke.',
    'Zod schemas validate data and infer TypeScript types.',
    'Share the same schema between client and server.',
    'React 19 adds form actions and useFormStatus.'
  ],
  exercises: [
    {
      id: 'fv-zod', title: 'A tiny Zod',
      instructions: '<p>Build a mini schema library: <code>z.string()</code> with chainable <code>.min(n, msg)</code>, <code>.email(msg)</code>; <code>z.number()</code> with <code>.min(n, msg)</code>; <code>z.object(shape)</code>. Every schema has <code>safeParse(value)</code> returning <code>{ success: true, data }</code> or <code>{ success: false, issues: [{ path, message }] }</code>. Type errors use the message <code>"Expected string"</code> / <code>"Expected number"</code>. Object issues carry the field path (<code>[\'age\']</code>); collect <b>all</b> issues, and for a field stop at its first failing rule.</p>',
      starter: `const z = {
  string() { return { safeParse: v => ({ success: true, data: v }) }; },
  number() { return { safeParse: v => ({ success: true, data: v }) }; },
  object(shape) { return { safeParse: v => ({ success: true, data: v }) }; }
};

const schema = z.object({ email: z.string().email('Enter a valid email'), age: z.number().min(18, 'Must be 18+') });
console.log(schema.safeParse({ email: 'ana@', age: 16 }));`,
      solution: `function base(check, typeMsg) {
  const rules = [];
  const s = {
    _rule(fn) { rules.push(fn); return s; },
    safeParse(v) {
      if (!check(v)) return { success: false, issues: [{ path: [], message: typeMsg }] };
      for (const r of rules) { const msg = r(v); if (msg) return { success: false, issues: [{ path: [], message: msg }] }; }
      return { success: true, data: v };
    }
  };
  return s;
}
const z = {
  string() {
    const s = base(v => typeof v === 'string', 'Expected string');
    s.min = (n, msg = 'Too short') => s._rule(v => (v.length < n ? msg : null));
    s.email = (msg = 'Invalid email') => s._rule(v => (/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v) ? null : msg));
    return s;
  },
  number() {
    const s = base(v => typeof v === 'number' && !Number.isNaN(v), 'Expected number');
    s.min = (n, msg = 'Too small') => s._rule(v => (v < n ? msg : null));
    return s;
  },
  object(shape) {
    return {
      safeParse(v) {
        if (typeof v !== 'object' || v === null) return { success: false, issues: [{ path: [], message: 'Expected object' }] };
        const issues = [], data = {};
        for (const [k, s] of Object.entries(shape)) {
          const r = s.safeParse(v[k]);
          if (r.success) data[k] = r.data;
          else r.issues.forEach(i => issues.push({ path: [k, ...i.path], message: i.message }));
        }
        return issues.length ? { success: false, issues } : { success: true, data };
      }
    };
  }
};

const schema = z.object({ email: z.string().email('Enter a valid email'), age: z.number().min(18, 'Must be 18+') });
console.log(schema.safeParse({ email: 'ana@', age: 16 }));`,
      tests: `
        const S = z.object({ email: z.string().email('Enter a valid email'), password: z.string().min(8, 'At least 8 characters'), age: z.number().min(18, 'Must be 18+') });
        test('valid', () => assertEqual(S.safeParse({ email: 'a@b.co', password: 'abcdefgh', age: 30 }), { success: true, data: { email: 'a@b.co', password: 'abcdefgh', age: 30 } }));
        test('collects all issues with paths', () => assertEqual(S.safeParse({ email: 'ana@', password: 'abc', age: 16 }).issues, [{ path: ['email'], message: 'Enter a valid email' }, { path: ['password'], message: 'At least 8 characters' }, { path: ['age'], message: 'Must be 18+' }]));
        test('type errors', () => assertEqual(S.safeParse({ email: 5, password: 'abcdefgh', age: '30' }).issues, [{ path: ['email'], message: 'Expected string' }, { path: ['age'], message: 'Expected number' }]));
        test('first failing rule per field', () => assertEqual(z.string().min(3, 'short').email('bad').safeParse('a').issues, [{ path: [], message: 'short' }]));
      `,
      hint: 'Each schema keeps a list of rule functions returning a message or null; object() runs each field schema and prefixes paths.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'fv-server', title: 'Bypassed validation',
      instructions: '<p>A signup form validates age ≥ 18 with Zod in the browser. A security review sends <code>curl -X POST /api/signup -d \'{"age": 12}\'</code> and the account is created. Fix?</p>',
      options: [
        { text: 'Validate the request body with the same Zod schema on the server and return 400 on failure', why: 'Client checks are for user experience; the server enforces rules.' },
        { text: 'Minify the client code', why: 'Anyone can still call the API.' },
        { text: 'Disable the submit button', why: 'curl does not use buttons.' },
        { text: 'Add CAPTCHA', why: 'Does not validate data.' }
      ],
      answer: 0,
      hint: 'Who must never trust the client?'
    }
  ],
  quiz: [
    { q: 'An uncontrolled input keeps its value:', options: ['In the DOM, read when needed', 'In React state', 'In the URL'], answer: 0, explain: 'refs/FormData.' },
    { q: 'Why does React Hook Form re-render less?', options: ['It registers inputs and subscribes components only to the state they read', 'It uses canvas', 'It disables React'], answer: 0, explain: 'Mostly uncontrolled.' },
    { q: 'z.infer<typeof schema> gives you:', options: ['The TypeScript type of valid data', 'A runtime check', 'A form'], answer: 0, explain: 'One source of truth.' },
    { q: 'Where must validation always run?', options: ['On the server', 'Only in the browser', 'In CSS'], answer: 0, explain: 'And also on the client for UX.' },
    { q: 'React 19 form actions let you:', options: ['Pass a function to <form action> and track pending state', 'Skip validation', 'Avoid HTML forms'], answer: 0, explain: 'useActionState, useFormStatus.' }
  ],
  project: {
    id: 'fv-project', title: 'A multi-step checkout form',
    kind: 'decision',
    instructions: '<p>Design a three-step checkout (address, shipping, payment) in React: users can go back without losing input, the address step validates postcodes per country, the payment step submits to the server, and errors from the server (card declined, address undeliverable) must show next to the right field.</p>',
    prompts: [{ label: 'Schemas and form structure.', rows: 5 }, { label: 'Server errors and accessibility.', rows: 3 }],
    checklist: ['One Zod schema per step, merged for the server.', 'Form state kept across steps (one useForm or a store).', 'Country-dependent refine for postcode.', 'Server returns field-path errors mapped with setError.', 'Focus first error; aria-describedby links.'],
    model: '<p><code>addressSchema</code>, <code>shippingSchema</code>, <code>paymentSchema</code>; <code>checkoutSchema = addressSchema.merge(shippingSchema).merge(paymentSchema)</code> used on the server. One <code>useForm</code> across steps (or step data in a small Zustand store) with <code>trigger([...stepFields])</code> before moving on. Postcode: <code>superRefine</code> by country. Server responds <code>{ fieldErrors: { "address.postcode": "Undeliverable" } }</code>; the client calls <code>setError</code> for each and moves to that step. Errors use <code>role="alert"</code>, inputs <code>aria-invalid</code> and <code>aria-describedby</code>.</p>',
    hint: 'Step schemas, one form state, server errors mapped to paths.'
  }
});

window.LESSONS.push({
  id: 'realtime',
  title: 'Real-time data: WebSockets, Server-Sent Events and live updates',
  summary: 'Polling vs Server-Sent Events vs WebSockets, Socket.IO and hosted services, reconnecting with backoff, and wiring live events into React state and query caches.',
  sections: [
    { heading: 'The problem', html: `<p>A support dashboard must show new tickets, a chat must show messages, and a stock ticker must move, all without the user pressing refresh. HTTP is request-response: the server cannot talk first. Real-time features need a channel the server can push through, and code that survives flaky mobile networks.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Polling</b>: ask every N seconds (<code>refetchInterval</code>). Simple, wasteful, delayed.</li><li><b>Server-Sent Events (SSE)</b>: <code>new EventSource('/events')</code>; one long HTTP response the server writes events into. One-way (server → client), auto-reconnect built in, works through most proxies. Used for notifications and AI token streaming.</li><li><b>WebSockets</b>: <code>new WebSocket('wss://...')</code> upgrades an HTTP connection to a two-way, message-based channel. For chat, collaboration, games.</li><li><b>Libraries and services</b>: Socket.IO (rooms, acknowledgements, fallbacks, reconnection), ws (Node), Pusher, Ably, Supabase Realtime, Firebase; Liveblocks/Yjs for collaborative editing.</li><li>In React: open the connection in an effect (or a store), update state or the query cache when events arrive, clean up on unmount.</li><li>Robustness: heartbeats, reconnect with exponential backoff and jitter, resync missed data after reconnect, idempotent message handling.</li></ul><p>Follow a reconnect in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p>A WebSocket starts as an HTTP/1.1 request with <code>Upgrade: websocket</code>; the server replies <code>101 Switching Protocols</code>, and the TCP connection then carries framed messages both ways (text or binary, with ping/pong control frames). Load balancers must keep connections sticky or use a shared pub/sub (Redis) so a message published on one server reaches clients connected to another. SSE is plain HTTP with <code>Content-Type: text/event-stream</code>; each event is <code>data: ...\\n\\n</code>, and the browser reconnects sending <code>Last-Event-ID</code> so the server can resume.</p>` },
    { heading: 'Worked example', html: `<pre><code>// a live ticket feed feeding TanStack Query
function useTicketEvents() {
  const qc = useQueryClient();
  useEffect(() =&gt; {
    let ws, retry = 0, timer, closed = false;
    const connect = () =&gt; {
      ws = new WebSocket('wss://api.example.com/tickets');
      ws.onopen = () =&gt; { retry = 0; qc.invalidateQueries({ queryKey: ['tickets'] }); };   // resync
      ws.onmessage = (e) =&gt; {
        const evt = JSON.parse(e.data);
        if (evt.type === 'ticket.created')
          qc.setQueryData(['tickets'], (old = []) =&gt; old.some(t =&gt; t.id === evt.ticket.id) ? old : [evt.ticket, ...old]);
      };
      ws.onclose = () =&gt; {
        if (closed) return;
        const delay = Math.min(30_000, 500 * 2 ** retry++) * (0.5 + Math.random() / 2);  // backoff + jitter
        timer = setTimeout(connect, delay);
      };
    };
    connect();
    return () =&gt; { closed = true; clearTimeout(timer); ws.close(); };
  }, [qc]);
}

// SSE: one-way stream
const es = new EventSource('/notifications');
es.addEventListener('notice', e =&gt; toast(JSON.parse(e.data).text));</code></pre>` },
    { heading: 'In real tools', html: `<p>Slack, Discord, Figma and Google Docs use WebSockets (plus CRDTs/OT for collaboration). ChatGPT-style apps stream tokens with SSE. Socket.IO is the most common Node real-time library; hosted services (Pusher, Ably, Supabase Realtime) handle scaling. GraphQL subscriptions run over WebSockets.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>No cleanup, so every re-render opens another socket.</li><li>Reconnecting instantly in a tight loop (thundering herd when the server restarts).</li><li>Not resyncing after reconnect, losing events sent while offline.</li><li>Duplicated items because events and refetches both add the same record.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Pick the simplest tool: polling → SSE → WebSockets.</li><li>Backoff with jitter; heartbeats to detect dead connections.</li><li>Treat events as hints: update or invalidate the cache, dedupe by id.</li><li>Use a managed service unless real-time is your core product.</li></ol>` }
  ],
  recap: [
    'Polling asks repeatedly; SSE streams server → client; WebSockets go both ways.',
    'Socket.IO and hosted services add rooms, acks and scaling.',
    'Reconnect with exponential backoff and jitter; resync afterwards.',
    'Feed events into state or the query cache, deduped by id.',
    'Always clean up connections.'
  ],
  exercises: [
    {
      id: 'rt-reconnect', title: 'A reconnecting socket client',
      instructions: '<p>Write <code>createLiveClient({ connect, schedule, onMessage })</code>. <code>connect()</code> returns a socket-like object with settable <code>onopen</code>, <code>onmessage</code>, <code>onclose</code> and a <code>send(text)</code> method. <code>schedule(fn, ms)</code> replaces setTimeout. The client must: reconnect after a close with delays 500, 1000, 2000, … capped at 8000 ms (no jitter here), reset the delay after a successful open; <b>queue</b> messages sent while disconnected and flush them in order on open; parse incoming JSON and pass it to <code>onMessage</code>, ignoring duplicates by <code>id</code>; and <code>close()</code> stops reconnecting. Return <code>{ send, close }</code>.</p>',
      starter: `function createLiveClient({ connect, schedule, onMessage }) {
  const ws = connect();
  return { send: t => ws.send(t), close() {} };
}

// a fake server for trying it out
function fakeSocket() { const s = { sent: [], send(t) { s.sent.push(t); } }; return s; }
const sockets = [], delays = [];
const client = createLiveClient({ connect: () => { const s = fakeSocket(); sockets.push(s); return s; }, schedule: (fn, ms) => { delays.push(ms); fn(); }, onMessage: m => console.log('got', m) });
client.send('hello');            // queued until open
sockets[0].onopen && sockets[0].onopen();
console.log(sockets[0].sent);    // ['hello']`,
      solution: `function createLiveClient({ connect, schedule, onMessage }) {
  let ws, open = false, closed = false, attempt = 0;
  const queue = [], seen = new Set();
  function start() {
    ws = connect();
    ws.onopen = () => { open = true; attempt = 0; while (queue.length) ws.send(queue.shift()); };
    ws.onmessage = e => {
      const msg = JSON.parse(e.data);
      if (msg.id != null) { if (seen.has(msg.id)) return; seen.add(msg.id); }
      onMessage(msg);
    };
    ws.onclose = () => {
      open = false;
      if (closed) return;
      const delay = Math.min(8000, 500 * 2 ** attempt++);
      schedule(start, delay);
    };
  }
  start();
  return {
    send(text) { if (open) ws.send(text); else queue.push(text); },
    close() { closed = true; }
  };
}

// a fake server for trying it out
function fakeSocket() { const s = { sent: [], send(t) { s.sent.push(t); } }; return s; }
const sockets = [], delays = [];
const client = createLiveClient({ connect: () => { const s = fakeSocket(); sockets.push(s); return s; }, schedule: (fn, ms) => { delays.push(ms); fn(); }, onMessage: m => console.log('got', m) });
client.send('hello');            // queued until open
sockets[0].onopen && sockets[0].onopen();
console.log(sockets[0].sent);    // ['hello']`,
      tests: `
        function setup() { const socks = [], ds = [], got = []; const fake = () => { const s = { sent: [], send(t) { s.sent.push(t); } }; socks.push(s); return s; }; const c = createLiveClient({ connect: fake, schedule: (fn, ms) => { ds.push(ms); fn(); }, onMessage: m => got.push(m) }); return { c, socks, ds, got }; }
        test('queue until open, then flush in order', () => { const { c, socks } = setup(); c.send('a'); c.send('b'); socks[0].onopen(); c.send('c'); assertEqual(socks[0].sent, ['a', 'b', 'c']); });
        test('backoff doubles and caps', () => { const { socks, ds } = setup(); for (let i = 0; i < 6; i++) socks[i].onclose(); assertEqual(ds, [500, 1000, 2000, 4000, 8000, 8000]); });
        test('reset after open', () => { const { socks, ds } = setup(); socks[0].onclose(); socks[1].onclose(); socks[2].onopen(); socks[2].onclose(); assertEqual(ds, [500, 1000, 500]); });
        test('dedupe by id', () => { const { socks, got } = setup(); socks[0].onopen(); socks[0].onmessage({ data: '{"id":1,"t":"x"}' }); socks[0].onmessage({ data: '{"id":1,"t":"x"}' }); socks[0].onmessage({ data: '{"id":2,"t":"y"}' }); assertEqual(got.map(m => m.id), [1, 2]); });
        test('close stops reconnecting', () => { const { c, socks, ds } = setup(); c.close(); socks[0].onclose(); assertEqual(ds, []); });
      `,
      hint: 'Track open/closed/attempt; onclose schedules start() with Math.min(8000, 500 * 2 ** attempt++); onopen resets attempt and flushes the queue.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'rt-which', title: 'Polling, SSE or WebSockets?',
      instructions: '<p>Choose the simplest channel that fits.</p>',
      buckets: ['Polling', 'Server-Sent Events', 'WebSockets'],
      items: [
        { text: 'Check an export job\'s status every 10 seconds', bucket: 'Polling', why: 'Rare, simple.' },
        { text: 'Stream an AI answer token by token', bucket: 'Server-Sent Events', why: 'One-way stream.' },
        { text: 'A multiplayer drawing board', bucket: 'WebSockets', why: 'Both directions, low latency.' },
        { text: 'Live notification badges', bucket: 'Server-Sent Events', why: 'Server pushes only.' },
        { text: 'A chat with typing indicators', bucket: 'WebSockets', why: 'Two-way, frequent.' }
      ],
      hint: 'Who talks, and how often?'
    }
  ],
  quiz: [
    { q: 'Server-Sent Events are:', options: ['A one-way server-to-client stream over HTTP', 'Two-way sockets', 'Polling'], answer: 0, explain: 'EventSource, auto-reconnect.' },
    { q: 'A WebSocket connection starts with:', options: ['An HTTP Upgrade request answered with 101', 'A UDP packet', 'A DNS query'], answer: 0, explain: 'Then framed messages.' },
    { q: 'Why add jitter to reconnect delays?', options: ['So thousands of clients do not reconnect at the same instant', 'To make it slower', 'For security'], answer: 0, explain: 'Avoid thundering herds.' },
    { q: 'After reconnecting, a client should:', options: ['Resync data it may have missed', 'Do nothing', 'Reload the page'], answer: 0, explain: 'Invalidate or fetch since last id.' },
    { q: 'Scaling WebSockets across servers usually needs:', options: ['A shared pub/sub (e.g. Redis) or a managed service', 'Bigger screens', 'Nothing'], answer: 0, explain: 'Messages must reach all servers.' }
  ],
  project: {
    id: 'rt-project', title: 'Live features for a delivery app',
    kind: 'decision',
    instructions: '<p>A food delivery web app needs: the order status updating live (placed → cooking → on the way → delivered), the courier\'s position on a map every 3 seconds while on the way, and chat between customer and courier. Users are often on mobile networks.</p>',
    prompts: [{ label: 'Channel per feature and why.', rows: 4 }, { label: 'Robustness on bad networks.', rows: 4 }],
    checklist: ['Status: SSE (or WebSocket) with resync via GET on reconnect.', 'Courier position: WebSocket or SSE, throttled, latest-wins.', 'Chat: WebSocket with message ids and acks.', 'Backoff + jitter, heartbeats.', 'Offline queue for chat; polling fallback.'],
    model: '<p>One WebSocket per active order (Socket.IO or a managed service) carrying three event types: <code>status</code>, <code>position</code>, <code>chat</code>. Status and position are "latest wins": on reconnect, fetch <code>GET /orders/:id</code> to resync. Positions are throttled to 3 s and interpolated on the map. Chat messages carry client-generated ids; the server acks; unacked messages are re-sent after reconnect and deduped server-side. Reconnect with exponential backoff + jitter, heartbeat every 20 s; if WebSockets fail entirely, fall back to polling the order every 10 s.</p>',
    hint: 'Events as hints, ids for dedupe, resync after reconnect.'
  }
});

window.LESSONS.push({
  id: 'dataflow',
  title: 'How data flows through a React app',
  summary: 'Putting it together: the four kinds of state (URL, server, client, form), where each lives, and the path from a click through a mutation, the API, the cache and back to the screen.',
  sections: [
    { heading: 'The problem', html: `<p>Bugs like "the list did not update after saving", "two parts of the page disagree", and "refresh loses my filters" are not bugs in one component: they come from data living in the wrong place or flowing in the wrong direction. Seeing the whole flow makes them easy to diagnose.</p>` },
    { heading: 'How it works', html: `<ul><li><b>URL state</b> (router): which page, ids, filters, tabs. Survives refresh, shareable.</li><li><b>Server state</b> (query cache): data owned by the backend; cached, revalidated, invalidated.</li><li><b>Client state</b> (component state or a store): UI choices, cart before checkout, theme.</li><li><b>Form state</b> (form library): what the user is typing, validation.</li><li>The loop: <i>event</i> (click) → <i>mutation</i> (API call) → <i>server</i> updates the database → <i>cache</i> invalidated or updated → <i>queries</i> refetch → <i>components</i> re-render. Real-time events can also invalidate.</li><li>Derived data (totals, filtered lists) is computed during render or with memo, never stored twice.</li></ul><p>The 3D diorama follows a "rename project" click through this loop, including a forgotten invalidation and an optimistic update that rolls back.</p>` },
    { heading: 'Under the hood', html: `<p>Each kind of state has one owner and one source of truth; everything else reads from it. React renders top-down: a change in an owner triggers re-render of subscribers (router subscribers for URL changes, query observers for cache changes, store selectors for client state). Bugs appear when a copy is made (server data copied into <code>useState</code>, URL filters copied into a store), because the copy does not update when the source does. The fix is almost always to delete the copy and read from the source.</p>` },
    { heading: 'Worked example', html: `<pre><code>// ProjectsPage: URL + server + client + form state, each in its place
function ProjectsPage() {
  const [search, setSearch] = useSearchParams();                    // URL state
  const status = search.get('status') ?? 'active';
  const { data: projects = [] } = useQuery({                          // server state
    queryKey: ['projects', { status }], queryFn: () =&gt; api.projects({ status }) });
  const view = useUiStore(s =&gt; s.projectView);                       // client state (grid | list)
  const total = projects.length;                                      // derived, not stored
  const rename = useMutation({
    mutationFn: api.renameProject,
    onSuccess: () =&gt; qc.invalidateQueries({ queryKey: ['projects'] })  // close the loop
  });
  return &lt;RenameDialog onSubmit={rename.mutate} /&gt;;                   // form state inside RHF
}</code></pre>` },
    { heading: 'In real tools', html: `<p>React DevTools (components, profiler), TanStack Query DevTools (cache entries, stale/fresh, observers), Redux/Zustand devtools, and the Network tab together show the whole loop. Architectures like "React Query + Zustand + React Router + RHF/Zod" are a common modern stack; Next.js and Remix move some of the loop to the server (Chapter 15).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Copying server data into local state or a store.</li><li>Storing derived values (totals) that drift from their source.</li><li>Forgetting to invalidate after mutations.</li><li>Keeping shareable filters outside the URL.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Classify every piece of state: URL, server, client, form.</li><li>One owner per piece; read, do not copy.</li><li>Derive during render.</li><li>Close every mutation loop with invalidate or a cache update.</li></ol>` }
  ],
  recap: [
    'Four kinds of state: URL, server, client, form.',
    'Each has one owner and one source of truth.',
    'Click → mutation → server → cache → re-render is the core loop.',
    'Copies of state go stale; derive instead.',
    'DevTools for each layer show where the loop breaks.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'df-kind', title: 'Classify the state',
      instructions: '<p>Which kind of state is each item in a project management app?</p>',
      buckets: ['URL state', 'Server state', 'Client state', 'Form state'],
      items: [
        { text: 'The selected project id', bucket: 'URL state', why: '/projects/:id.' },
        { text: 'The list of tasks in the project', bucket: 'Server state', why: 'Owned by the backend.' },
        { text: 'Whether the sidebar is collapsed', bucket: 'Client state', why: 'UI preference.' },
        { text: 'The title being typed into "New task"', bucket: 'Form state', why: 'Draft input.' },
        { text: 'Filter: only my tasks', bucket: 'URL state', why: 'Shareable view.' },
        { text: 'The current user\'s profile from /api/me', bucket: 'Server state', why: 'Fetched and cached.' }
      ],
      hint: 'Who owns it, and should it survive a refresh?'
    },
    {
      kind: 'scenario', type: 'choice', id: 'df-copy', title: 'The edit form shows old data',
      instructions: '<p><code>const { data } = useQuery(...); const [project, setProject] = useState(data);</code>. After another user renames the project and the query refetches, the page still shows the old name. Fix?</p>',
      options: [
        { text: 'Read data directly from the query; only keep form drafts in form state (initialised when editing starts)', why: 'The copy never updates after the first render.' },
        { text: 'Add a useEffect that copies data into state', why: 'Works but adds an extra render and still risks overwriting edits.' },
        { text: 'Turn off refetching', why: 'Hides fresh data.' },
        { text: 'Reload the page', why: 'Not a fix.' }
      ],
      answer: 0,
      hint: 'useState(initial) uses the initial value only once.'
    }
  ],
  quiz: [
    { q: 'Shareable filters belong in:', options: ['The URL', 'A global store', 'localStorage only'], answer: 0, explain: 'Survive refresh, shareable.' },
    { q: 'Data owned by the backend is best kept in:', options: ['A query cache', 'useState copies', 'The URL'], answer: 0, explain: 'Server state.' },
    { q: 'Why not store a cart total next to the items?', options: ['It can drift; derive it during render', 'It is too big', 'React forbids it'], answer: 0, explain: 'One source of truth.' },
    { q: 'After a mutation, the loop is closed by:', options: ['Invalidating or updating the cache', 'A page reload', 'A new store'], answer: 0, explain: 'Then queries refetch.' },
    { q: 'useState(data) from a query causes stale UI because:', options: ['The initial value is used only on the first render', 'Queries are slow', 'useState is async'], answer: 0, explain: 'Copies do not follow the source.' }
  ],
  project: {
    id: 'df-project', title: 'Diagnose three data bugs',
    kind: 'decision',
    instructions: '<p>Explain and fix: (1) after adding a comment, the comment count in the sidebar stays the same until refresh; (2) after refreshing the page, the user loses their selected filters and sort; (3) the header shows the old avatar after the user uploads a new one on the profile page, though the profile page shows the new one.</p>',
    prompts: [{ label: 'Cause and fix for each.', rows: 6 }],
    checklist: ['(1) missing invalidation of the count query (or derive count from comments).', '(2) filters in component state → move to search params.', '(3) two caches/copies of the user → one [\'me\'] query used by both, invalidated after upload.', 'Each fix removes a copy or closes a loop.'],
    model: '<p>(1) The add-comment mutation invalidates <code>[\'comments\', id]</code> but the sidebar reads <code>[\'project\', id]</code> with a <code>commentCount</code>; invalidate both (or derive the count from the comments query). (2) Filters live in <code>useState</code>; move them to <code>useSearchParams</code>. (3) The header copied the user into a store at login while the profile page uses <code>[\'me\']</code>; delete the copy, make the header read <code>useQuery([\'me\'])</code>, and invalidate <code>[\'me\']</code> after upload.</p>',
    hint: 'Find the copy or the open loop.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'In React Router, nested routes render into:', options: ['<Outlet />', '<Slot />', '<ng-content>'], answer: 0, explain: 'Shared layouts.' },
  { q: 'Zustand components re-render when:', options: ['Their selected value changes', 'Any state changes', 'Every second'], answer: 0, explain: 'Selectors + useSyncExternalStore.' },
  { q: 'In TanStack Query, the query key must include:', options: ['Every variable the fetch depends on', 'Only the URL', 'A random number'], answer: 0, explain: 'Otherwise caches collide.' },
  { q: 'A Zod schema shared with the server ensures:', options: ['The same rules validate on both sides', 'Faster rendering', 'No forms are needed'], answer: 0, explain: 'And inferred types.' },
  { q: 'Which channel streams one-way server events over HTTP?', options: ['Server-Sent Events', 'WebSockets', 'Polling'], answer: 0, explain: 'EventSource.' }
);

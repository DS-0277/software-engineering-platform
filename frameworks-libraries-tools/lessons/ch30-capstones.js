// Frameworks, Libraries & Tools · Chapter 30 · Capstone projects

var CAP_NOTE = '<p class="muted">A capstone is built on your own computer with the real tools. This lesson gives the brief, the architecture, the key code and the commands; the exercises here practise its trickiest parts in the browser, and the project at the end is your build plan and review checklist.</p>';

window.LESSONS.push({
  id: 'capdashboard',
  title: 'Capstone 1: a React sales dashboard with Vite, Tailwind and TanStack Query',
  summary: 'Build the bakery\'s sales dashboard end to end: a Vite + React + TypeScript project, Tailwind styling, TanStack Query for server data with loading, error and refetch states, a chart, filters kept in the URL, and tests with Vitest, Testing Library and MSW, finished with a production build and a bundle check.',
  sections: [
    { heading: 'The problem', html: `<p>The bakery manager wants one screen: today\'s revenue and orders, sales by hour as a chart, the best-selling products, and a filter by shop and category. It must stay fresh during the day, work on a tablet, and never show a blank page when the API is slow. This capstone combines Chapters 4 to 9, 13 and 14: tooling, React, styling, server state and tests.</p>${CAP_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Scaffold</b>: <code>npm create vite@latest bakery-dash -- --template react-ts</code>, then Tailwind (<code>@tailwindcss/vite</code>), <code>@tanstack/react-query</code>, <code>react-router</code>, <code>chart.js</code> with <code>react-chartjs-2</code>, and dev dependencies Vitest, Testing Library, MSW, ESLint and Prettier.</li><li><b>Folders</b>: <code>src/api/</code> (typed fetch functions and query keys), <code>src/features/sales/</code> (components, hooks, tests), <code>src/components/</code> (shared UI), <code>src/mocks/</code> (MSW handlers).</li><li><b>Data</b>: <code>useQuery({ queryKey: [\'sales\', shop, date], queryFn, refetchInterval: 60_000 })</code>. Loading shows skeletons, errors show a retry button, and old data stays visible while refetching.</li><li><b>Filters in the URL</b>: <code>useSearchParams</code> stores <code>?shop=soho&amp;category=bread</code>, so a refresh or a shared link keeps the view.</li><li><b>Derived data</b>: totals, top products and hourly buckets are computed from the query data with pure functions you can unit test.</li><li><b>Tests</b>: unit tests for the pure functions; component tests with MSW returning fixed sales; one test for the error state.</li></ul><p>Follow the build in the terminal lab and track your milestones on the board.</p>` },
    { heading: 'Under the hood', html: `<p>The key decision is <b>where each kind of state lives</b> (Chapter 14): server data in TanStack Query\'s cache (never copied into <code>useState</code>), filters in the URL, and only truly local UI state (an open dropdown) in components. Everything else is <b>derived</b> during render, memoised with <code>useMemo</code> only if profiling shows it matters. Query keys include every input of the request, so changing the shop automatically fetches and caches a separate entry, and switching back is instant. MSW intercepts <code>fetch</code> at the network layer in tests and in the browser during development, so components are tested with their real data hooks.</p>` },
    { heading: 'Worked example', html: `<pre><code>// src/api/sales.ts
export type Order = { id: number; shop: string; category: 'bread' | 'pastry' | 'cake'; total: number; at: string };
export const salesKey = (shop: string, date: string) =&gt; ['sales', shop, date] as const;
export async function fetchSales(shop: string, date: string): Promise&lt;Order[]&gt; {
  const res = await fetch(\`/api/sales?shop=\${shop}&amp;date=\${date}\`);
  if (!res.ok) throw new Error(\`Sales request failed: \${res.status}\`);
  return res.json();
}

// src/features/sales/useSales.ts
export function useSales(shop: string, date: string) {
  return useQuery({ queryKey: salesKey(shop, date), queryFn: () =&gt; fetchSales(shop, date), refetchInterval: 60_000, placeholderData: keepPreviousData });
}

// src/features/sales/Dashboard.tsx
export function Dashboard() {
  const [params, setParams] = useSearchParams();
  const shop = params.get('shop') ?? 'soho', category = params.get('category') ?? 'all';
  const { data = [], isPending, isError, refetch, isFetching } = useSales(shop, today());
  const visible = category === 'all' ? data : data.filter(o =&gt; o.category === category);
  if (isPending) return &lt;DashboardSkeleton /&gt;;
  if (isError) return &lt;ErrorPanel onRetry={refetch} /&gt;;
  return (
    &lt;main className="grid gap-4 p-4 md:grid-cols-3"&gt;
      &lt;Kpi label="Revenue" value={formatGBP(sum(visible))} /&gt;
      &lt;Kpi label="Orders" value={visible.length} /&gt;
      &lt;HourlyChart buckets={byHour(visible)} /&gt;
      &lt;CategoryFilter value={category} onChange={c =&gt; setParams({ shop, category: c })} /&gt;
      {isFetching &amp;&amp; &lt;span className="text-sm text-stone-500"&gt;Updating…&lt;/span&gt;}
    &lt;/main&gt;
  );
}</code></pre>` },
    { heading: 'In real tools', html: `<ul><li><code>npm run dev</code> (Vite), <code>npx vitest</code>, <code>npx eslint .</code>, <code>npm run build</code> then <code>npx vite-bundle-visualizer</code>.</li><li>TanStack Query Devtools show every query, its key, status and cache age.</li><li><code>npx msw init public/</code> enables the mock service worker in the browser during development.</li><li>Deploy the static <code>dist/</code> to any static host (Chapter 15) with the API URL as an env variable.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Copying query data into <code>useState</code> and syncing it with effects.</li><li>Query keys that forget an input (the shop), so different shops share one cache entry.</li><li>Showing a spinner over the whole page on every background refetch.</li><li>Testing implementation details (internal state) instead of what the user sees.</li><li>Shipping all of Chart.js when you only need a bar chart: register only the parts you use.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Server state in the query cache, filters in the URL, everything else derived.</li><li>Pure functions for calculations, unit tested.</li><li>Loading, error, empty and stale states designed on purpose.</li><li>MSW for realistic tests; one test per important state.</li><li>Lint, type-check, test and build in CI; check bundle size before shipping.</li></ul>` }
  ],
  recap: [
    'Vite + React + TS, Tailwind, TanStack Query, Chart.js, Vitest + MSW.',
    'Server state in the query cache, filters in the URL, the rest derived.',
    'Design loading, error, empty and refetching states.',
    'Test pure functions and real components with mocked network.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'cdash-filter', title: 'Dashboard core in real React',
      instructions: '<p>Finish <code>Dashboard</code> for the <code>ORDERS</code> list. It keeps a <code>category</code> in state (start <code>\'all\'</code>) and a sort direction (start descending by total).</p><ul><li>Four buttons with class <code>cat</code> and text <code>all</code>, <code>bread</code>, <code>pastry</code>, <code>cake</code> set the category.</li><li><code>&lt;b class="revenue"&gt;</code> shows the visible orders\' total formatted with <code>formatGBP</code> (given); <code>&lt;b class="count"&gt;</code> shows how many.</li><li>A button <code>.sort</code> toggles between descending and ascending total.</li><li>A <code>&lt;ul&gt;</code> with one <code>&lt;li&gt;</code> per visible order, text <code>#id name</code> (for example <code>#3 Sourdough</code>), in the chosen order.</li><li>With no visible orders, show <code>&lt;p class="empty"&gt;No orders yet&lt;/p&gt;</code> instead of the list.</li></ul>',
      html: '<div id="root"></div>',
      starter: `import { useState } from 'react';

const ORDERS = [
  { id: 1, name: 'Croissant', category: 'pastry', total: 2.4 },
  { id: 2, name: 'Birthday cake', category: 'cake', total: 28 },
  { id: 3, name: 'Sourdough', category: 'bread', total: 4.5 },
  { id: 4, name: 'Pain au chocolat', category: 'pastry', total: 2.8 },
  { id: 5, name: 'Rye loaf', category: 'bread', total: 3.9 }
];
const formatGBP = n => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);

function Dashboard({ orders }) {
  return <main><b className="revenue">{formatGBP(0)}</b></main>;
}

mount(<Dashboard orders={ORDERS} />);`,
      solution: `import { useState } from 'react';

const ORDERS = [
  { id: 1, name: 'Croissant', category: 'pastry', total: 2.4 },
  { id: 2, name: 'Birthday cake', category: 'cake', total: 28 },
  { id: 3, name: 'Sourdough', category: 'bread', total: 4.5 },
  { id: 4, name: 'Pain au chocolat', category: 'pastry', total: 2.8 },
  { id: 5, name: 'Rye loaf', category: 'bread', total: 3.9 }
];
const formatGBP = n => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);

function Dashboard({ orders }) {
  const [category, setCategory] = useState('all');
  const [desc, setDesc] = useState(true);
  const visible = (category === 'all' ? orders : orders.filter(o => o.category === category))
    .toSorted((a, b) => desc ? b.total - a.total : a.total - b.total);
  const revenue = visible.reduce((s, o) => s + o.total, 0);
  return (
    <main>
      {['all', 'bread', 'pastry', 'cake'].map(c => <button key={c} className="cat" onClick={() => setCategory(c)}>{c}</button>)}
      <b className="revenue">{formatGBP(revenue)}</b> <b className="count">{visible.length}</b>
      <button className="sort" onClick={() => setDesc(d => !d)}>{desc ? 'Highest first' : 'Lowest first'}</button>
      {visible.length ? <ul>{visible.map(o => <li key={o.id}>#{o.id} {o.name}</li>)}</ul> : <p className="empty">No orders yet</p>}
    </main>
  );
}

mount(<Dashboard orders={ORDERS} />);`,
      tests: `
        const cats = () => [...doc.querySelectorAll('.cat')];
        const items = () => [...doc.querySelectorAll('li')].map(li => li.textContent);
        test('all orders, highest first', () => { assertEqual(doc.querySelector('.revenue').textContent, '£41.60'); assertEqual(doc.querySelector('.count').textContent, '5'); assertEqual(items()[0], '#2 Birthday cake'); });
        test('filter bread', () => { click(cats().find(b => b.textContent === 'bread')); assertEqual(items(), ['#3 Sourdough', '#5 Rye loaf']); assertEqual(doc.querySelector('.revenue').textContent, '£8.40'); });
        test('sort ascending', () => { click(doc.querySelector('.sort')); assertEqual(items(), ['#5 Rye loaf', '#3 Sourdough']); });
        test('empty state', () => { mount(React.createElement(Dashboard, { orders: [] })); assertEqual(doc.querySelector('.empty').textContent, 'No orders yet'); assertEqual(doc.querySelector('.revenue').textContent, '£0.00'); });
      `,
      hint: 'Derive the visible list from props and two pieces of state; never store the filtered list in state.'
    },
    {
      id: 'cdash-hours', title: 'Sales by hour for the chart',
      instructions: '<p>Write <code>byHour(orders, open, close)</code>. Each order has <code>at</code> (an ISO time such as <code>\'2026-12-22T09:41:00\'</code>, local time) and <code>total</code>. Return one bucket per hour from <code>open</code> up to but not including <code>close</code>: <code>{ hour: \'09:00\', orders, revenue }</code>, with revenue rounded to 2 decimal places. Hours with no orders still appear with zeros; orders outside opening hours are ignored.</p>',
      starter: `function byHour(orders, open, close) {
  return [];
}`,
      solution: `function byHour(orders, open, close) {
  const buckets = [];
  for (let h = open; h < close; h++) buckets.push({ hour: String(h).padStart(2, '0') + ':00', orders: 0, revenue: 0 });
  for (const o of orders) {
    const h = Number(o.at.slice(11, 13));
    if (h < open || h >= close) continue;
    const b = buckets[h - open];
    b.orders++; b.revenue = Math.round((b.revenue + o.total) * 100) / 100;
  }
  return buckets;
}`,
      tests: `
        const day = [{ at: '2026-12-22T07:55:00', total: 3 }, { at: '2026-12-22T08:10:00', total: 2.4 }, { at: '2026-12-22T08:59:59', total: 0.1 }, { at: '2026-12-22T08:30:00', total: 0.2 }, { at: '2026-12-22T10:05:00', total: 28 }, { at: '2026-12-22T11:00:00', total: 5 }];
        test('buckets with gaps', () => assertEqual(byHour(day, 8, 11), [{ hour: '08:00', orders: 3, revenue: 2.7 }, { hour: '09:00', orders: 0, revenue: 0 }, { hour: '10:00', orders: 1, revenue: 28 }]));
        test('no orders', () => assertEqual(byHour([], 7, 9), [{ hour: '07:00', orders: 0, revenue: 0 }, { hour: '08:00', orders: 0, revenue: 0 }]));
      `,
      hint: 'Create every bucket first, then drop each order into its hour.'
    }
  ],
  quiz: [
    { q: 'Where should the dashboard\'s sales data live?', options: ['In TanStack Query\'s cache, keyed by shop and date', 'Copied into useState with an effect', 'In localStorage'], answer: 0, explain: 'Server state belongs in the query cache.' },
    { q: 'Why keep filters in the URL?', options: ['Refreshing or sharing the link keeps the same view', 'URLs are faster than state', 'React requires it'], answer: 0, explain: 'useSearchParams.' },
    { q: 'What should a background refetch look like?', options: ['Old data stays visible with a small "Updating…" hint', 'A full-page spinner', 'A blank page'], answer: 0, explain: 'keepPreviousData / isFetching.' },
    { q: 'What does MSW let the tests do?', options: ['Use the real data hooks with a mocked network', 'Skip rendering', 'Run in production'], answer: 0, explain: 'It intercepts fetch.' },
    { q: 'Why compute totals in pure functions?', options: ['They are easy to unit test and reuse', 'They run on the server', 'They avoid JSX'], answer: 0, explain: 'Derived data.' }
  ],
  project: {
    id: 'cdash-project', title: 'Build the sales dashboard',
    kind: 'decision',
    instructions: '<p>Build the dashboard on your computer. Write your plan: folder structure, the queries and their keys, the state map (what lives where), the screens and states, and the tests. Then use the checklist as your review before you call it done.</p>',
    prompts: [{ label: 'Structure, queries and state map.', rows: 5 }, { label: 'States, tests and release checks.', rows: 5 }],
    checklist: ['Vite + React + TS; Tailwind; ESLint + Prettier.', 'Typed API module; query keys include every input.', 'Filters in the URL; no server data in useState.', 'Skeleton, error with retry, empty and updating states.', 'Hourly chart from a tested byHour().', 'Vitest + Testing Library + MSW; an error-state test.', 'CI runs lint, types, tests and build; bundle checked.'],
    model: '<p><code>src/api/sales.ts</code> exports <code>Order</code>, <code>salesKey(shop, date)</code> and <code>fetchSales</code>; <code>features/sales/</code> has <code>useSales</code>, <code>Dashboard</code>, <code>Kpi</code>, <code>HourlyChart</code>, <code>CategoryFilter</code>, <code>TopProducts</code> and <code>stats.ts</code> (<code>sum</code>, <code>byHour</code>, <code>topProducts</code>). State map: sales in the query cache (refetch every 60 s, previous data kept), shop and category in the URL, chart hover in local state. Screens: skeleton while pending, an error panel with Retry, "No orders yet" for an empty day, and "Updating…" during refetch. Tests: <code>stats.test.ts</code> for the pure functions; <code>Dashboard.test.tsx</code> with MSW handlers for normal data, an empty day and a 500 error; one filter test that checks the URL changes. CI runs <code>tsc --noEmit</code>, ESLint, Vitest and <code>vite build</code>, and fails if the main chunk grows past 150 kB gzipped.</p>',
    hint: 'Decide where each piece of state lives before writing components.'
  }
});

window.LESSONS.push({
  id: 'capvueng',
  title: 'Capstone 2: an ordering app in Vue or Angular, with routing, state and forms',
  summary: 'Build the bakery\'s pre-order app in the framework you prefer: Vue 3 with Vue Router, Pinia and a validated form, or Angular with standalone components, the router, a signal store and typed reactive forms. Same features, two idiomatic architectures, side by side.',
  sections: [
    { heading: 'The problem', html: `<p>Customers want to pre-order for Saturday: browse the menu, open a product page, add items to a basket that survives navigation, and fill in a pickup form with validation (name, phone, a pickup time within opening hours). The bakery has a Vue team and an Angular team, so this capstone lets you pick one, and shows how the other would do the same thing. It combines Chapters 10, 11 and 14\'s ideas.</p>${CAP_NOTE}` },
    { heading: 'How it works', html: `<table class="be-tbl"><thead><tr><th>Need</th><th>Vue 3</th><th>Angular</th></tr></thead><tbody><tr><td>Scaffold</td><td><code>npm create vue@latest</code> (TS, Router, Pinia, Vitest)</td><td><code>ng new bakery --routing --style=scss</code></td></tr><tr><td>Pages</td><td>Vue Router routes: <code>/</code>, <code>/products/:id</code>, <code>/basket</code>, <code>/checkout</code></td><td><code>provideRouter(routes)</code> with lazy <code>loadComponent</code></td></tr><tr><td>Basket state</td><td>Pinia store: state, getters, actions</td><td>An injectable service with signals and <code>computed</code></td></tr><tr><td>Server data</td><td><code>fetch</code> in composables (or TanStack Query for Vue)</td><td><code>HttpClient</code> with an interceptor; <code>toSignal</code> or <code>httpResource</code></td></tr><tr><td>Form</td><td><code>v-model</code> + a schema (Zod or VeeValidate)</td><td>Typed reactive forms with <code>Validators</code> and a custom validator</td></tr><tr><td>Guard</td><td><code>beforeEnter</code>: basket must not be empty</td><td><code>CanActivateFn</code> doing the same</td></tr><tr><td>Tests</td><td>Vitest + Vue Test Utils</td><td>Jasmine/Karma or Jest/Vitest + TestBed</td></tr></tbody></table><p>Use the board to track milestones, and the exercises to build the basket store and the pickup validator.</p>` },
    { heading: 'Under the hood', html: `<p>Both frameworks give you fine-grained reactivity now: Vue tracks reads of refs and reactive proxies; Angular signals track reads inside templates and <code>computed</code>. In both, the basket total is a <b>computed</b> value, never stored, and the checkout guard reads the same store the header badge reads, so they cannot disagree. The pickup rule ("between 07:00 and 15:00 on a day we\'re open, at least 2 hours from now") is a pure function used by the form validator and by the server, which is the only place that can truly enforce it.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Vue: stores/basket.ts
export const useBasket = defineStore('basket', () =&gt; {
  const lines = ref&lt;Line[]&gt;([]);
  const count = computed(() =&gt; lines.value.reduce((n, l) =&gt; n + l.qty, 0));
  const total = computed(() =&gt; lines.value.reduce((s, l) =&gt; s + l.qty * l.price, 0));
  function add(p: Product, qty = 1) { const l = lines.value.find(x =&gt; x.id === p.id); l ? (l.qty += qty) : lines.value.push({ ...p, qty }); }
  return { lines, count, total, add };
});
// router: { path: '/checkout', component: Checkout, beforeEnter: () =&gt; useBasket().count &gt; 0 || '/basket' }

// Angular: basket.store.ts
@Injectable({ providedIn: 'root' })
export class BasketStore {
  readonly lines = signal&lt;Line[]&gt;([]);
  readonly count = computed(() =&gt; this.lines().reduce((n, l) =&gt; n + l.qty, 0));
  readonly total = computed(() =&gt; this.lines().reduce((s, l) =&gt; s + l.qty * l.price, 0));
  add(p: Product, qty = 1) { this.lines.update(ls =&gt; ls.some(l =&gt; l.id === p.id) ? ls.map(l =&gt; l.id === p.id ? { ...l, qty: l.qty + qty } : l) : [...ls, { ...p, qty }]); }
}
export const hasItems: CanActivateFn = () =&gt; inject(BasketStore).count() &gt; 0 || inject(Router).parseUrl('/basket');

// Angular form
form = inject(FormBuilder).nonNullable.group({
  name: ['', Validators.required],
  phone: ['', [Validators.required, Validators.pattern(/^\\+?[0-9 ]{10,15}$/)]],
  pickup: ['', [Validators.required, pickupValidator(() =&gt; new Date())]]
});</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Vue: <code>npm run dev</code>, Vue DevTools (Pinia and router tabs), <code>npm run test:unit</code>, <code>vue-tsc --noEmit</code>.</li><li>Angular: <code>ng serve</code>, <code>ng generate component|service|guard</code>, Angular DevTools (signal graph and injector tree), <code>ng test</code>, <code>ng build</code>.</li><li>Both: Playwright for one end-to-end "pre-order" test.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Storing the basket total instead of computing it.</li><li>Destructuring a Pinia store and losing reactivity (use <code>storeToRefs</code>).</li><li>Mutating an array inside an Angular signal without <code>update</code> or a new array.</li><li>Validation only in the browser; the server must check pickup times too.</li><li>Eagerly loading every page instead of lazy routes.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>One store for the basket, read everywhere; totals as computed values.</li><li>Lazy-load routes; guard checkout.</li><li>Pure, shared validation rules; show errors after the field is touched.</li><li>Component tests for the basket and form; one end-to-end order.</li><li>Pick the framework your team knows, and use its idioms rather than imitating the other.</li></ul>` }
  ],
  recap: [
    'Same features, two idioms: Vue Router + Pinia + v-model, or Angular router + signal store + reactive forms.',
    'Totals are computed; one store feeds header, basket and guard.',
    'Validation rules are pure functions shared with the server.',
    'Lazy routes, a checkout guard and tests in both.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'cvue-basket', title: 'The basket store in real Vue and Pinia',
      instructions: VUE_NOTE + '<p>Write a Pinia setup store <code>useBasket</code> with <code>lines</code> (a ref, empty), computed <code>count</code> (sum of qty) and <code>total</code> (sum of qty × price, rounded to 2 decimals), <code>add(product, qty = 1)</code> (merge by <code>id</code>), and <code>remove(id)</code> (drop the line). Then a <code>Badge</code> component whose template shows <code>{{ basket.count }}</code>. The checks mount <code>Badge</code> with Pinia and call the store.</p>',
      html: '<div id="app"></div>',
      starter: `import { createApp, ref, computed } from 'vue';
import { createPinia, defineStore } from 'pinia';

const useBasket = defineStore('basket', () => {
  const lines = ref([]);
  return { lines };
});

const Badge = {
  setup() { return { basket: useBasket() }; },
  template: \`<span class="badge">{{ basket.count }}</span>\`
};

const pinia = createPinia();
createApp(Badge).use(pinia).mount('#app');`,
      solution: `import { createApp, ref, computed } from 'vue';
import { createPinia, defineStore } from 'pinia';

const useBasket = defineStore('basket', () => {
  const lines = ref([]);
  const count = computed(() => lines.value.reduce((n, l) => n + l.qty, 0));
  const total = computed(() => Math.round(lines.value.reduce((s, l) => s + l.qty * l.price, 0) * 100) / 100);
  function add(p, qty = 1) {
    const l = lines.value.find(x => x.id === p.id);
    if (l) l.qty += qty; else lines.value.push({ ...p, qty });
  }
  function remove(id) { lines.value = lines.value.filter(l => l.id !== id); }
  return { lines, count, total, add, remove };
});

const Badge = {
  setup() { return { basket: useBasket() }; },
  template: \`<span class="badge">{{ basket.count }}</span>\`
};

const pinia = createPinia();
createApp(Badge).use(pinia).mount('#app');`,
      tests: `
        const p = Pinia.createPinia();
        const { vm } = render(Badge, null, [p]);
        const b = vm.basket;
        test('add and merge', () => { b.add({ id: 1, name: 'Croissant', price: 2.4 }); b.add({ id: 2, name: 'Rye', price: 3.9 }, 2); b.add({ id: 1, name: 'Croissant', price: 2.4 }, 11); assertEqual(b.lines.map(l => l.qty), [12, 2]); });
        test('count and total', () => { assertEqual(b.count, 14); assertEqual(b.total, 36.6); });
        test('remove', () => { b.remove(2); assertEqual(b.count, 12); assertEqual(b.total, 28.8); });
      `,
      hint: 'computed(() => lines.value.reduce(...)); find the line by id in add.'
    },
    {
      id: 'cvue-pickup', title: 'The pickup-time rule',
      instructions: '<p>Write <code>pickupError(pickup, now)</code> for the form validator (both are <code>Date</code> objects in local time). Return the first problem as a string, or <code>null</code>:</p><ol><li><code>\'Choose a pickup time\'</code> if <code>pickup</code> is missing or an invalid date;</li><li><code>\'We are closed on Mondays\'</code> if it is a Monday;</li><li><code>\'Pickup is between 07:00 and 15:00\'</code> if the time is before 07:00 or after 15:00 (15:00 exactly is allowed);</li><li><code>\'Please allow at least 2 hours\'</code> if it is less than 2 hours after <code>now</code>;</li><li><code>\'Pre-orders are up to 14 days ahead\'</code> if it is more than 14 days after <code>now</code>.</li></ol>',
      starter: `function pickupError(pickup, now) {
  return null;
}`,
      solution: `function pickupError(pickup, now) {
  if (!(pickup instanceof Date) || isNaN(pickup.getTime())) return 'Choose a pickup time';
  if (pickup.getDay() === 1) return 'We are closed on Mondays';
  const mins = pickup.getHours() * 60 + pickup.getMinutes();
  if (mins < 7 * 60 || mins > 15 * 60) return 'Pickup is between 07:00 and 15:00';
  const diff = pickup - now;
  if (diff < 2 * 3600000) return 'Please allow at least 2 hours';
  if (diff > 14 * 86400000) return 'Pre-orders are up to 14 days ahead';
  return null;
}`,
      tests: `
        const now = new Date(2026, 11, 22, 9, 0);   // Tuesday 22 Dec 2026, 09:00
        test('valid', () => assertEqual(pickupError(new Date(2026, 11, 26, 10, 30), now), null));
        test('missing', () => { assertEqual(pickupError(null, now), 'Choose a pickup time'); assertEqual(pickupError(new Date('nope'), now), 'Choose a pickup time'); });
        test('Monday', () => assertEqual(pickupError(new Date(2026, 11, 28, 10, 0), now), 'We are closed on Mondays'));
        test('hours', () => { assertEqual(pickupError(new Date(2026, 11, 23, 6, 59), now), 'Pickup is between 07:00 and 15:00'); assertEqual(pickupError(new Date(2026, 11, 23, 15, 1), now), 'Pickup is between 07:00 and 15:00'); assertEqual(pickupError(new Date(2026, 11, 23, 15, 0), now), null); });
        test('too soon', () => assertEqual(pickupError(new Date(2026, 11, 22, 10, 30), now), 'Please allow at least 2 hours'));
        test('too far', () => assertEqual(pickupError(new Date(2027, 0, 6, 10, 0), now), 'Pre-orders are up to 14 days ahead'));
      `,
      hint: 'Check in the given order and return as soon as one rule fails.'
    }
  ],
  quiz: [
    { q: 'In Vue, where does the basket live so every page sees it?', options: ['A Pinia store', 'A prop passed through every component', 'A global variable'], answer: 0, explain: 'Angular: an injectable service.' },
    { q: 'How should the basket total be kept?', options: ['As a computed value from the lines', 'As a separate number updated by hand', 'In localStorage only'], answer: 0, explain: 'Derived, never stored.' },
    { q: 'What does a checkout guard do?', options: ['Stops navigation to /checkout when the basket is empty', 'Encrypts the form', 'Caches pages'], answer: 0, explain: 'beforeEnter or CanActivateFn.' },
    { q: 'Why share the pickup rule with the server?', options: ['Only the server can truly enforce it', 'Browsers cannot read dates', 'To save bundle size'], answer: 0, explain: 'Client validation is for the user\'s convenience.' },
    { q: 'Destructuring a Pinia store directly loses:', options: ['Reactivity (use storeToRefs)', 'Its types', 'Its actions'], answer: 0, explain: 'Actions are fine; state needs storeToRefs.' }
  ],
  project: {
    id: 'cvue-project', title: 'Build the pre-order app',
    kind: 'decision',
    instructions: '<p>Choose Vue or Angular and build the pre-order app. Write your plan: routes, the store, data fetching, the form and its validation, and tests. Then explain in a few lines how the other framework would differ.</p>',
    prompts: [{ label: 'Your framework: routes, store, data, form.', rows: 6 }, { label: 'Tests, and how the other framework would do it.', rows: 4 }],
    checklist: ['Routes: menu, product/:id, basket, checkout; lazy loaded.', 'One basket store with computed count and total.', 'Checkout guard on an empty basket.', 'Typed form with name, phone and pickup; pure pickupError shared rule.', 'Loading and error states for the menu.', 'Component tests for store and form; one Playwright pre-order test.', 'A short comparison with the other framework.'],
    model: '<p>Vue choice: routes <code>/</code>, <code>/products/:id</code> (props: true), <code>/basket</code>, <code>/checkout</code> (beforeEnter checks <code>useBasket().count</code>), each lazy with <code>() =&gt; import()</code>. Pinia setup store as in the exercise, persisted to localStorage with a plugin. Menu loaded through a <code>useMenu()</code> composable with loading and error refs. Checkout uses <code>v-model</code> fields validated with a Zod schema whose pickup refinement calls <code>pickupError</code>; errors show after blur; submit posts to <code>/api/orders</code>, which re-checks the rule. Tests: store unit tests, a checkout component test with mocked fetch, and a Playwright test that pre-orders a dozen croissants. Angular would use a <code>BasketStore</code> service with signals, <code>CanActivateFn</code>, <code>HttpClient</code> with an interceptor for errors, and a typed <code>FormGroup</code> with a custom validator calling the same <code>pickupError</code>.</p>',
    hint: 'One store, computed totals, a guard and a shared rule.'
  }
});

window.LESSONS.push({
  id: 'capnext',
  title: 'Capstone 3: a full-stack Next.js app with auth and server actions',
  summary: 'Build a staff portal for the bakery with the Next.js App Router: server components that read the database through an ORM, sign-in with Auth.js, middleware and per-action authorisation, server actions with Zod validation for creating and updating orders, cache revalidation, and deployment with environment variables.',
  sections: [
    { heading: 'The problem', html: `<p>Shop staff need a private portal: sign in, see today\'s orders, mark them ready, and add walk-in orders. Managers can also change prices. It should be one codebase, fast to load, and secure: a server action is a public HTTP endpoint, so every one must check who is calling. This capstone combines Chapters 15 (Next.js), 17 (auth) and 19 (ORMs).</p>${CAP_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Scaffold</b>: <code>npx create-next-app@latest staff-portal</code> (TypeScript, App Router, Tailwind, ESLint), then Auth.js (<code>next-auth</code>), Prisma or Drizzle, and Zod.</li><li><b>Routes</b>: <code>app/(auth)/sign-in/page.tsx</code>, <code>app/orders/page.tsx</code> (server component listing orders), <code>app/orders/[id]/page.tsx</code>, <code>app/admin/prices/page.tsx</code> (managers only).</li><li><b>Auth</b>: Auth.js with a provider (email magic link or the company\'s OAuth); the session carries <code>role</code>. <code>middleware.ts</code> redirects signed-out users away from <code>/orders</code> and <code>/admin</code>.</li><li><b>Reads</b>: server components call a <b>data layer</b> (<code>lib/orders.ts</code>) that checks the session and queries the database, so no API route is needed for reads.</li><li><b>Writes</b>: server actions in <code>app/orders/actions.ts</code> with <code>"use server"</code>: authenticate, authorise by role, validate input with Zod, write, then <code>revalidatePath(\'/orders\')</code>.</li><li><b>Forms</b>: <code>&lt;form action={markReady}&gt;</code> works without JavaScript; <code>useActionState</code> shows errors and pending state.</li></ul><p>Follow one "mark ready" click through the 3D lab, including an attacker calling the action directly.</p>` },
    { heading: 'Under the hood', html: `<p>Middleware runs before routing on every matching request, which makes it good for redirects but not a security boundary on its own: a server action is reachable by a POST to the page\'s URL with the action\'s id, whatever the middleware matcher says. So authorisation lives in the <b>data layer and every action</b>, close to the data. Server components run only on the server, so database credentials and the ORM never reach the browser; marking a module <code>import \'server-only\'</code> makes the build fail if a client component imports it. After a mutation, <code>revalidatePath</code> or <code>revalidateTag</code> marks cached renders as stale, so the next request renders fresh data and the action\'s response can carry the updated page.</p>` },
    { heading: 'Worked example', html: `<pre><code>// app/orders/actions.ts
'use server';
import { z } from 'zod';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';

const MarkReady = z.object({ id: z.coerce.number().int().positive() });

export async function markReady(prev: State, formData: FormData): Promise&lt;State&gt; {
  const session = await auth();
  if (!session?.user) return { error: 'Please sign in' };
  if (!['staff', 'manager'].includes(session.user.role)) return { error: 'Not allowed' };
  const parsed = MarkReady.safeParse({ id: formData.get('id') });
  if (!parsed.success) return { error: 'Invalid order id' };
  const order = await db.order.findUnique({ where: { id: parsed.data.id } });
  if (!order || order.shopId !== session.user.shopId) return { error: 'Order not found' };
  await db.order.update({ where: { id: order.id }, data: { status: 'READY' } });
  revalidatePath('/orders');
  return { ok: true };
}

// app/orders/page.tsx (server component)
export default async function OrdersPage() {
  const orders = await listTodaysOrders();          // data layer checks the session
  return &lt;OrderTable orders={orders} /&gt;;            // rows contain &lt;MarkReadyButton id={o.id} /&gt;
}

// middleware.ts
export { auth as middleware } from '@/auth';
export const config = { matcher: ['/orders/:path*', '/admin/:path*'] };</code></pre>` },
    { heading: 'In real tools', html: `<ul><li><code>npm run dev</code> with Turbopack; <code>npx prisma migrate dev</code> or <code>npx drizzle-kit push</code> for the schema; <code>npx auth secret</code> for <code>AUTH_SECRET</code>.</li><li>Next.js build output marks each route as static or dynamic; check it after adding auth.</li><li>Deploy to Vercel or any Node host; set <code>DATABASE_URL</code>, <code>AUTH_SECRET</code> and provider secrets as environment variables, never in the repo.</li><li>Playwright for sign-in and the mark-ready flow, with a seeded test database.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Relying on middleware or hidden buttons for security; actions must check the session and role themselves.</li><li>Checking the role but not ownership (a staff member at Soho marking a Camden order).</li><li>Trusting <code>formData</code> without validation.</li><li>Importing the database client into a client component.</li><li>Forgetting to revalidate, so the list shows old statuses.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>A data access layer that every read and action goes through, with auth checks inside.</li><li>Zod schemas for all action inputs; return friendly errors, log details.</li><li><code>server-only</code> on modules with secrets; env vars validated at startup.</li><li>Progressive enhancement: forms work before JavaScript loads.</li><li>Tests for authorisation rules: signed out, wrong role, wrong shop, right person.</li></ul>` }
  ],
  recap: [
    'App Router: server components read through a data layer; server actions write.',
    'Auth.js for sessions; middleware for redirects, not as the only check.',
    'Every action: authenticate, authorise (role and ownership), validate, write, revalidate.',
    'Secrets stay on the server; server-only guards the boundary.'
  ],
  exercises: [
    {
      id: 'cnext-authz', title: 'Authorise an action',
      instructions: '<p>Write <code>authorize(session, action, order)</code> returning <code>\'ok\'</code> or an error string, checked in this order:</p><ol><li>no <code>session</code> or no <code>session.user</code>: <code>\'Please sign in\'</code>;</li><li>role not allowed for the action: <code>\'Not allowed\'</code>. Allowed roles: <code>markReady</code> and <code>createOrder</code>: staff and manager; <code>changePrice</code> and <code>refund</code>: manager only. Unknown actions are not allowed;</li><li>for actions on an existing <code>order</code> (passed as an object; <code>null</code> means not found): <code>\'Order not found\'</code> if it is <code>null</code> or its <code>shopId</code> differs from the user\'s, unless the user is a manager with <code>shopId: \'*\'</code> (all shops). <code>createOrder</code> and <code>changePrice</code> take no order (it is <code>undefined</code>), so skip this check for them;</li><li>for <code>refund</code>: <code>\'Only paid orders can be refunded\'</code> unless <code>order.status</code> is <code>\'PAID\'</code> or <code>\'READY\'</code>.</li></ol>',
      starter: `function authorize(session, action, order) {
  return 'ok';
}`,
      solution: `function authorize(session, action, order) {
  if (!session || !session.user) return 'Please sign in';
  const roles = { markReady: ['staff', 'manager'], createOrder: ['staff', 'manager'], changePrice: ['manager'], refund: ['manager'] };
  const user = session.user;
  if (!(roles[action] || []).includes(user.role)) return 'Not allowed';
  if (order !== undefined) {
    const everywhere = user.role === 'manager' && user.shopId === '*';
    if (order === null || (!everywhere && order.shopId !== user.shopId)) return 'Order not found';
  }
  if (action === 'refund' && !['PAID', 'READY'].includes(order.status)) return 'Only paid orders can be refunded';
  return 'ok';
}`,
      tests: `
        const staff = { user: { role: 'staff', shopId: 'soho' } }, mgr = { user: { role: 'manager', shopId: 'soho' } }, boss = { user: { role: 'manager', shopId: '*' } };
        const sohoOrder = { id: 9, shopId: 'soho', status: 'PAID' }, camdenOrder = { id: 10, shopId: 'camden', status: 'PAID' };
        test('signed out', () => assertEqual(authorize(null, 'markReady', sohoOrder), 'Please sign in'));
        test('staff marks own shop', () => assertEqual(authorize(staff, 'markReady', sohoOrder), 'ok'));
        test('staff other shop', () => assertEqual(authorize(staff, 'markReady', camdenOrder), 'Order not found'));
        test('staff cannot change prices', () => assertEqual(authorize(staff, 'changePrice'), 'Not allowed'));
        test('manager prices and create', () => { assertEqual(authorize(mgr, 'changePrice'), 'ok'); assertEqual(authorize(staff, 'createOrder'), 'ok'); });
        test('all-shops manager', () => assertEqual(authorize(boss, 'refund', camdenOrder), 'ok'));
        test('refund status', () => assertEqual(authorize(mgr, 'refund', { id: 3, shopId: 'soho', status: 'NEW' }), 'Only paid orders can be refunded'));
        test('missing order', () => assertEqual(authorize(mgr, 'markReady', null), 'Order not found'));
        test('unknown action', () => assertEqual(authorize(boss, 'deleteEverything'), 'Not allowed'));
      `,
      hint: 'A role table, then ownership, then the business rule. "Order not found" hides orders from other shops.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'cnext-where', title: 'Server or client component?',
      instructions: '<p>Where does each part of the staff portal belong?</p>',
      buckets: ['Server component', 'Client component (\'use client\')', 'Server action (\'use server\')'],
      items: [
        { text: 'The orders table, read from the database', bucket: 'Server component', why: 'Reads data on the server; no JS needed for the table itself.' },
        { text: 'The price list page for managers', bucket: 'Server component', why: 'Data read on the server after an auth check.' },
        { text: 'A live search box that filters the table as you type', bucket: 'Client component (\'use client\')', why: 'Needs state and input events in the browser.' },
        { text: 'A "Ready" button showing a pending spinner', bucket: 'Client component (\'use client\')', why: 'useFormStatus or useActionState run in the browser.' },
        { text: 'Mark an order as ready in the database', bucket: 'Server action (\'use server\')', why: 'A mutation with auth checks.' },
        { text: 'Change a price, then revalidate the menu', bucket: 'Server action (\'use server\')', why: 'Write plus revalidatePath.' }
      ],
      hint: 'Reading data, interacting in the browser, or changing data?'
    }
  ],
  quiz: [
    { q: 'Why must each server action check the session itself?', options: ['Actions are reachable by direct POST requests, whatever the UI shows', 'Middleware never runs', 'Sessions expire every second'], answer: 0, explain: 'They are public endpoints.' },
    { q: 'What does revalidatePath(\'/orders\') do after a mutation?', options: ['Marks cached renders of /orders as stale so fresh data is shown', 'Deletes the page', 'Reloads the server'], answer: 0, explain: 'Or revalidateTag.' },
    { q: 'Where should database queries for the orders page run?', options: ['In a server component or data layer on the server', 'In a client component', 'In middleware'], answer: 0, explain: 'Credentials never reach the browser.' },
    { q: 'What does import \'server-only\' protect against?', options: ['Accidentally importing server code into a client component', 'Slow builds', 'CSS conflicts'], answer: 0, explain: 'The build fails instead.' },
    { q: 'Besides the role, what else must "mark ready" check?', options: ['That the order belongs to the user\'s shop', 'The user\'s browser', 'The time zone'], answer: 0, explain: 'Ownership.' }
  ],
  project: {
    id: 'cnext-project', title: 'Build the staff portal',
    kind: 'decision',
    instructions: '<p>Build the staff portal. Write your plan: routes and which are server or client components, the auth setup and roles, the data layer, each server action and its checks, and how you test the security rules.</p>',
    prompts: [{ label: 'Routes, auth and data layer.', rows: 5 }, { label: 'Actions, checks and tests.', rows: 5 }],
    checklist: ['App Router pages; server components for reads.', 'Auth.js with role and shopId in the session.', 'Middleware redirects; data layer and actions check auth.', 'Zod-validated server actions; revalidate after writes.', 'server-only on db and secrets; env vars validated.', 'Forms work without JS; pending and error states.', 'Tests: signed out, wrong role, wrong shop, success.'],
    model: '<p>Routes: <code>/sign-in</code>, <code>/orders</code> and <code>/orders/[id]</code> (server components), <code>/admin/prices</code> (managers). Auth.js with the company\'s Google Workspace provider; a <code>jwt</code> callback adds <code>role</code> and <code>shopId</code> from the staff table. <code>middleware.ts</code> redirects signed-out users. <code>lib/dal.ts</code> (marked <code>server-only</code>) has <code>listTodaysOrders()</code> and <code>getOrder(id)</code>, each calling <code>authorize</code> first. Actions <code>markReady</code>, <code>createWalkIn</code> and <code>changePrice</code> each run auth, role and shop checks, Zod parsing, the Prisma write and <code>revalidatePath</code>. Buttons use <code>useActionState</code> for errors and pending state. Tests: unit tests for <code>authorize</code>; Playwright with a seeded DB signs in as Soho staff, marks an order ready, and confirms a Camden order id returns "Order not found" and that <code>/admin/prices</code> redirects.</p>',
    hint: 'Treat every action like a public API endpoint.'
  }
});

window.LESSONS.push({
  id: 'capapi',
  title: 'Capstone 4: a layered backend API in NestJS or FastAPI',
  summary: 'Build the bakery\'s orders API with clean layers: routers and controllers, services with the business rules, repositories over an ORM, DTO validation, a global error handler, authentication, OpenAPI docs generated from code, configuration, logging, and tests at each layer, in NestJS (TypeScript) or FastAPI (Python).',
  sections: [
    { heading: 'The problem', html: `<p>Every front end in this chapter talks to an orders API: list the menu, create an order, change its status. It must reject bad input with clear messages, never leak stack traces, keep business rules in one place, document itself for the mobile team, and be easy to test. This capstone puts Chapters 16 to 19 together. Pick NestJS if your team writes TypeScript, FastAPI if it writes Python; the layers are the same.</p>${CAP_NOTE}` },
    { heading: 'How it works', html: `<table class="be-tbl"><thead><tr><th>Layer</th><th>NestJS</th><th>FastAPI</th></tr></thead><tbody><tr><td>Router + controller</td><td><code>@Controller(\'orders\')</code> with <code>@Get</code>, <code>@Post</code></td><td><code>APIRouter(prefix="/orders")</code> path functions</td></tr><tr><td>Input validation</td><td>DTO classes with class-validator and a global <code>ValidationPipe</code> (or Zod)</td><td>Pydantic models in the signature</td></tr><tr><td>Service</td><td><code>@Injectable() OrdersService</code></td><td>A plain class or functions, injected with <code>Depends</code></td></tr><tr><td>Repository</td><td>Prisma or TypeORM behind an <code>OrdersRepository</code></td><td>SQLAlchemy session behind a repository</td></tr><tr><td>Errors</td><td>Domain errors mapped by an exception filter</td><td><code>@app.exception_handler</code> for domain errors</td></tr><tr><td>Auth</td><td>A guard checking a JWT; roles decorator</td><td>A dependency that decodes the token</td></tr><tr><td>Docs</td><td><code>@nestjs/swagger</code> at <code>/docs</code></td><td>Built in at <code>/docs</code> and <code>/openapi.json</code></td></tr><tr><td>Tests</td><td>Jest/Vitest unit tests + Supertest e2e</td><td>pytest + <code>TestClient</code> (httpx)</td></tr></tbody></table><p>Follow one request through the layers in the workflow, and build the service and error mapping in the exercises.</p>` },
    { heading: 'Under the hood', html: `<p>The rule that keeps this maintainable: <b>dependencies point inwards</b>. Controllers know HTTP and call services; services know the business and call repositories through an interface; repositories know the database. Services throw <b>domain errors</b> (<code>OrderNotFound</code>, <code>PickupTooSoon</code>) that know nothing about HTTP; one global handler maps them to status codes and a consistent problem+json body. Because the service only depends on a repository interface, unit tests pass an in-memory fake, and only a few integration tests need a real database (often in a container, Chapter 28). The OpenAPI document is generated from the same DTOs and decorators that validate requests, so docs and behaviour cannot drift, and the mobile team generates its client from it (Chapter 19).</p>` },
    { heading: 'Worked example', html: `<pre><code>// NestJS: orders.controller.ts
@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Post() @HttpCode(201)
  create(@Body() dto: CreateOrderDto, @User() user: AuthUser) { return this.orders.create(dto, user); }
  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) { return this.orders.get(id); }
}

// orders.service.ts
@Injectable()
export class OrdersService {
  constructor(private readonly repo: OrdersRepository, private readonly clock: Clock) {}
  async create(dto: CreateOrderDto, user: AuthUser) {
    const error = pickupError(new Date(dto.pickup), this.clock.now());
    if (error) throw new ValidationFailed({ pickup: error });
    return this.repo.insert({ ...dto, customerId: user.id, status: 'NEW' });
  }
  async get(id: number) { return (await this.repo.find(id)) ?? throw_(new OrderNotFound(id)); }
}

// domain-errors.filter.ts maps OrderNotFound → 404, ValidationFailed → 422, Conflict → 409</code></pre>
<pre><code># FastAPI: app/orders/router.py
router = APIRouter(prefix="/orders", tags=["orders"])

class CreateOrder(BaseModel):
    items: list[Line] = Field(min_length=1, max_length=20)
    pickup: datetime

@router.post("", status_code=201, response_model=OrderOut)
def create(body: CreateOrder, user: User = Depends(current_user), svc: OrdersService = Depends(orders_service)):
    return svc.create(body, user)

@app.exception_handler(OrderNotFound)
def not_found(request, exc): return JSONResponse({"title": "Order not found", "id": exc.id}, status_code=404)</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>NestJS: <code>npx @nestjs/cli new orders-api</code>, <code>nest g resource orders</code>, <code>npm run start:dev</code>, Swagger UI at <code>/docs</code>.</li><li>FastAPI: <code>uv init</code>, <code>uv add "fastapi[standard]" sqlalchemy pydantic-settings</code>, <code>fastapi dev app/main.py</code>, docs at <code>/docs</code>.</li><li>Database locally with Docker Compose (Chapter 28); migrations with Prisma Migrate or Alembic.</li><li>Bruno collection in the repo for manual checks (Chapter 28); generated client for the apps.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Business rules in controllers, so the CLI importer and the HTTP API disagree.</li><li>Services that import HTTP exceptions, tying them to the web layer.</li><li>Returning ORM entities directly, leaking internal fields like password hashes.</li><li>A 500 with a stack trace for a validation problem.</li><li>Only end-to-end tests, so every test needs a database and runs slowly.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Thin controllers, rich services, repositories behind interfaces.</li><li>Validate at the edge with DTOs or Pydantic; enforce business rules in services.</li><li>Domain errors plus one global mapper to consistent problem+json responses.</li><li>Response DTOs to control what leaves the API.</li><li>Unit tests for services with fakes; a few integration and e2e tests; OpenAPI checked in CI.</li></ul>` }
  ],
  recap: [
    'Router/controller → service → repository, dependencies pointing inwards.',
    'DTOs or Pydantic validate input; services enforce rules and throw domain errors.',
    'One global handler maps domain errors to HTTP statuses.',
    'OpenAPI generated from code; tests at each layer.'
  ],
  exercises: [
    {
      id: 'capi-layers', title: 'Service, repository and error mapping',
      instructions: '<p>Build three small layers.</p><ul><li><code>class NotFound extends Error</code> and <code>class Invalid extends Error</code> (with a <code>fields</code> object) are given.</li><li><code>makeService(repo)</code> returns <code>{ create(dto), get(id), setStatus(id, status) }</code>. <code>create</code> throws <code>new Invalid({ items: \'Add at least one item\' })</code> if <code>dto.items</code> is missing or empty, or <code>new Invalid({ qty: \'Quantity must be 1 to 50\' })</code> if any item\'s <code>qty</code> is not an integer from 1 to 50; otherwise it returns <code>repo.insert({ items, status: \'NEW\' })</code>. <code>get</code> returns <code>repo.find(id)</code> or throws <code>new NotFound(\'Order \' + id)</code>. <code>setStatus</code> only allows NEW→READY, READY→COLLECTED and NEW→CANCELLED; otherwise it throws <code>new Invalid({ status: \'Cannot go from X to Y\' })</code>.</li><li><code>handle(service, fn)</code> runs <code>fn(service)</code> and returns <code>{ status: 200, body }</code>; <code>Invalid</code> becomes <code>{ status: 422, body: { title: \'Validation failed\', errors: fields } }</code>, <code>NotFound</code> becomes <code>{ status: 404, body: { title: \'Not found\', detail: message } }</code>, and anything else <code>{ status: 500, body: { title: \'Internal error\' } }</code> (never the message).</li></ul><p>A fake in-memory repository is in the starter.</p>',
      starter: `class NotFound extends Error {}
class Invalid extends Error { constructor(fields) { super('Invalid'); this.fields = fields; } }

function memoryRepo() {
  const rows = new Map(); let next = 1;
  return {
    insert(o) { const row = { id: next++, ...o }; rows.set(row.id, row); return row; },
    find(id) { return rows.get(id) || null; },
    update(id, patch) { const row = { ...rows.get(id), ...patch }; rows.set(id, row); return row; }
  };
}

function makeService(repo) {
  return {};
}

function handle(service, fn) {
  return { status: 200, body: fn(service) };
}`,
      solution: `class NotFound extends Error {}
class Invalid extends Error { constructor(fields) { super('Invalid'); this.fields = fields; } }

function memoryRepo() {
  const rows = new Map(); let next = 1;
  return {
    insert(o) { const row = { id: next++, ...o }; rows.set(row.id, row); return row; },
    find(id) { return rows.get(id) || null; },
    update(id, patch) { const row = { ...rows.get(id), ...patch }; rows.set(id, row); return row; }
  };
}

function makeService(repo) {
  const ALLOWED = { NEW: ['READY', 'CANCELLED'], READY: ['COLLECTED'] };
  const svc = {
    create(dto) {
      if (!dto || !Array.isArray(dto.items) || dto.items.length === 0) throw new Invalid({ items: 'Add at least one item' });
      if (dto.items.some(i => !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 50)) throw new Invalid({ qty: 'Quantity must be 1 to 50' });
      return repo.insert({ items: dto.items, status: 'NEW' });
    },
    get(id) { const o = repo.find(id); if (!o) throw new NotFound('Order ' + id); return o; },
    setStatus(id, status) {
      const o = svc.get(id);
      if (!(ALLOWED[o.status] || []).includes(status)) throw new Invalid({ status: 'Cannot go from ' + o.status + ' to ' + status });
      return repo.update(id, { status });
    }
  };
  return svc;
}

function handle(service, fn) {
  try { return { status: 200, body: fn(service) }; }
  catch (e) {
    if (e instanceof Invalid) return { status: 422, body: { title: 'Validation failed', errors: e.fields } };
    if (e instanceof NotFound) return { status: 404, body: { title: 'Not found', detail: e.message } };
    return { status: 500, body: { title: 'Internal error' } };
  }
}`,
      tests: `
        const svc = makeService(memoryRepo());
        test('create', () => assertEqual(handle(svc, s => s.create({ items: [{ sku: 'croissant', qty: 12 }] })), { status: 200, body: { id: 1, items: [{ sku: 'croissant', qty: 12 }], status: 'NEW' } }));
        test('validation', () => { assertEqual(handle(svc, s => s.create({ items: [] })), { status: 422, body: { title: 'Validation failed', errors: { items: 'Add at least one item' } } }); assertEqual(handle(svc, s => s.create({ items: [{ sku: 'rye', qty: '12' }] })).body.errors, { qty: 'Quantity must be 1 to 50' }); });
        test('not found', () => assertEqual(handle(svc, s => s.get(99)), { status: 404, body: { title: 'Not found', detail: 'Order 99' } }));
        test('status machine', () => { assertEqual(handle(svc, s => s.setStatus(1, 'READY')).body.status, 'READY'); assertEqual(handle(svc, s => s.setStatus(1, 'CANCELLED')), { status: 422, body: { title: 'Validation failed', errors: { status: 'Cannot go from READY to CANCELLED' } } }); });
        test('no leaks on 500', () => assertEqual(handle(svc, () => { throw new TypeError('db password is hunter2'); }), { status: 500, body: { title: 'Internal error' } }));
      `,
      hint: 'The service throws domain errors; only handle() knows about status codes.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'capi-layer', title: 'Which layer?',
      instructions: '<p>Put each piece of the orders API in the right layer.</p>',
      buckets: ['Controller / router', 'Service', 'Repository'],
      items: [
        { text: 'Read the :id path parameter and the JSON body', bucket: 'Controller / router', why: 'HTTP details stay at the edge.' },
        { text: 'Return 201 with a Location header', bucket: 'Controller / router', why: 'Status codes and headers are HTTP.' },
        { text: 'An order can be cancelled only while it is NEW', bucket: 'Service', why: 'A business rule.' },
        { text: 'Apply 10% off for a dozen or more', bucket: 'Service', why: 'Pricing is business logic.' },
        { text: 'SELECT the order with its lines in one query', bucket: 'Repository', why: 'Data access.' },
        { text: 'Map database rows to Order objects', bucket: 'Repository', why: 'Persistence details stay here.' }
      ],
      hint: 'HTTP, rules, or storage?'
    }
  ],
  quiz: [
    { q: 'Where do business rules belong in a layered API?', options: ['In services', 'In controllers', 'In the database driver'], answer: 0, explain: 'Controllers stay thin.' },
    { q: 'Why should services throw domain errors rather than HTTP exceptions?', options: ['So they are reusable outside HTTP and one handler maps them', 'HTTP exceptions are slower', 'Domain errors are shorter'], answer: 0, explain: 'Dependencies point inwards.' },
    { q: 'What makes services easy to unit test?', options: ['Depending on a repository interface you can fake', 'Using a real database always', 'Global variables'], answer: 0, explain: 'In-memory fakes.' },
    { q: 'What should a 500 response contain?', options: ['A generic message, with details only in logs', 'The full stack trace', 'The database password'], answer: 0, explain: 'Never leak internals.' },
    { q: 'How do NestJS and FastAPI produce OpenAPI docs?', options: ['From the same DTOs, models and decorators that validate requests', 'By hand-written YAML only', 'They cannot'], answer: 0, explain: 'Docs cannot drift.' }
  ],
  project: {
    id: 'capi-project', title: 'Build the orders API',
    kind: 'decision',
    instructions: '<p>Build the orders API in NestJS or FastAPI. Write your plan: modules and layers, endpoints, validation, domain errors and their mapping, auth, configuration and the test pyramid.</p>',
    prompts: [{ label: 'Layers, endpoints and validation.', rows: 5 }, { label: 'Errors, auth, config and tests.', rows: 5 }],
    checklist: ['Endpoints: GET /menu, POST /orders, GET /orders/:id, PATCH /orders/:id/status.', 'DTOs or Pydantic models; response models hide internals.', 'Service with pricing, pickup and status rules; injected clock.', 'Repository over Prisma or SQLAlchemy; migrations.', 'Domain errors → one handler → problem+json.', 'JWT auth with roles; config from env validated at startup.', 'Unit tests with fakes, integration tests with a container DB, e2e for 3 flows; OpenAPI in CI.'],
    model: '<p>NestJS: <code>MenuModule</code> and <code>OrdersModule</code>. <code>OrdersController</code> maps four endpoints and nothing else; <code>CreateOrderDto</code> and <code>OrderResponseDto</code> use class-validator and Swagger decorators. <code>OrdersService</code> holds pricing (dozen discount), the pickup rule with an injected <code>Clock</code>, and the status machine, throwing <code>ValidationFailed</code>, <code>OrderNotFound</code> and <code>InvalidTransition</code>; a global <code>DomainErrorFilter</code> maps them to 422, 404 and 409 problem+json, and anything else to a logged 500. <code>OrdersRepository</code> wraps Prisma. <code>JwtAuthGuard</code> plus a <code>@Roles(\'staff\')</code> decorator protect status changes. <code>ConfigModule</code> validates <code>DATABASE_URL</code> and <code>JWT_SECRET</code> with Zod at boot. Tests: service unit tests with an in-memory repository and a fixed clock; repository tests against PostgreSQL in Testcontainers; Supertest e2e for create, read and status change. CI publishes <code>openapi.json</code> and fails on breaking changes.</p>',
    hint: 'Thin edges, rich middle, one error mapper.'
  }
});

window.LESSONS.push({
  id: 'capmobile',
  title: 'Capstone 5: a mobile to-do app in SwiftUI, Jetpack Compose or Kotlin Multiplatform',
  summary: 'Build an offline-first to-do app for bakery staff (opening and closing checklists): a native UI in SwiftUI or Compose, local storage with SwiftData or Room, a sync layer with the orders API that queues changes while offline, optionally shared with Kotlin Multiplatform, plus tests and a TestFlight or Play internal release.',
  sections: [
    { heading: 'The problem', html: `<p>Staff tick through an opening checklist at 6 a.m. in a basement kitchen with no signal. The app must work offline, keep every tick, sync when the phone reconnects, and never lose a change made on two phones at once. This capstone combines Chapters 21 to 24: platform UI, state, storage, background work and release.</p>${CAP_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Pick a track</b>: SwiftUI + SwiftData (iOS), Jetpack Compose + Room + ViewModel (Android), or KMP with a shared <code>TaskRepository</code> and sync engine plus native UIs (or Compose Multiplatform).</li><li><b>Screens</b>: checklists, a checklist\'s tasks with tick boxes, add/edit task, and a small sync status bar.</li><li><b>Local first</b>: the UI reads and writes only the local database. Every change also goes into an <b>outbox</b> table of pending operations.</li><li><b>Sync</b>: when online (and periodically with BackgroundTasks or WorkManager), push the outbox to the API, then pull changes since the last sync token.</li><li><b>Conflicts</b>: each task has <code>updatedAt</code>; the newer change wins per field, and deletes win over edits.</li><li><b>Release</b>: unit tests for the sync engine, UI tests for ticking a task, then TestFlight or a Play internal testing track (Chapter 21).</li></ul><p>Build the task list in the simulated Xcode lab, and the sync merge in the exercises.</p>` },
    { heading: 'Under the hood', html: `<p>Offline-first flips the usual flow: the network is a background detail, not the source of every screen. SwiftData\'s <code>@Query</code> and Room\'s <code>Flow</code> queries make the UI observe the database, so a sync that writes new rows updates the screen automatically. The outbox gives you <b>at-least-once</b> delivery: if the app is killed mid-sync, pending operations are still there next time, so the server must make them <b>idempotent</b> (each operation has an id; repeating it does nothing new). Clocks on phones disagree, so many apps let the server assign the authoritative <code>updatedAt</code>, or use more advanced approaches like CRDTs for collaborative data.</p>` },
    { heading: 'Worked example', html: `<pre><code>// SwiftUI + SwiftData
@Model final class TaskItem {
    var title: String
    var done: Bool = false
    var updatedAt: Date = .now
    init(title: String) { self.title = title }
}

struct ChecklistView: View {
    @Query(sort: \\TaskItem.title) private var tasks: [TaskItem]
    @Environment(\\.modelContext) private var context
    @State private var newTitle = ""
    var body: some View {
        List {
            ForEach(tasks) { task in
                Toggle(task.title, isOn: Binding(get: { task.done }, set: { task.done = $0; task.updatedAt = .now; Outbox.record(.update(task)) }))
            }
            .onDelete { idx in idx.map { tasks[$0] }.forEach { Outbox.record(.delete($0)); context.delete($0) } }
        }
        .safeAreaInset(edge: .bottom) {
            HStack { TextField("New task", text: $newTitle); Button("Add") { let t = TaskItem(title: newTitle); context.insert(t); Outbox.record(.create(t)); newTitle = "" } }.padding()
        }
    }
}

// Compose + Room (Android)
@Query("SELECT * FROM tasks ORDER BY title") fun observe(): Flow&lt;List&lt;TaskEntity&gt;&gt;
val tasks by viewModel.tasks.collectAsStateWithLifecycle()
WorkManager.getInstance(ctx).enqueueUniquePeriodicWork("sync", KEEP, PeriodicWorkRequestBuilder&lt;SyncWorker&gt;(15, MINUTES).setConstraints(networkConnected).build())</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Xcode: new App project with SwiftData storage; Instruments to check the list scrolls smoothly; TestFlight for staff.</li><li>Android Studio: Empty Activity (Compose), Room with KSP, WorkManager, the Database Inspector and App Inspection to watch the outbox.</li><li>KMP: the KMP wizard, SQLDelight or Room (KMP) in <code>commonMain</code>, Ktor for sync, SKIE for Swift-friendly APIs.</li><li>Network Link Conditioner (iOS) and the Emulator\'s network settings to test offline and flaky networks.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Screens that call the API directly and show a spinner (or an error) offline.</li><li>Sync without an outbox, so changes made offline are lost when the app is killed.</li><li>Non-idempotent sync operations, creating duplicate tasks on retry.</li><li>Using a list index or title as identity, so two tasks named "Check fridge" get mixed up.</li><li>Doing sync on the main thread.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>UI observes the local database; the network only feeds it.</li><li>Stable ids (UUIDs) created on the device; an outbox with operation ids.</li><li>A clear conflict rule, tested.</li><li>Background sync with platform schedulers and connectivity constraints.</li><li>Test offline, reconnect, and two-device conflicts before release.</li></ul>` }
  ],
  recap: [
    'Offline-first: the UI reads the local database; sync runs in the background.',
    'An outbox of idempotent operations survives crashes and retries.',
    'Conflicts resolved by a clear, tested rule (newest field wins; deletes win).',
    'SwiftUI + SwiftData, Compose + Room + WorkManager, or KMP shared sync.'
  ],
  exercises: [
    {
      id: 'cmob-merge', title: 'Merge local and server tasks',
      instructions: '<p>Write <code>mergeTasks(local, remote)</code>. Both are arrays of tasks <code>{ id, title, done, updatedAt, deleted? }</code> (<code>updatedAt</code> is a number). Return the merged list sorted by <code>id</code>:</p><ul><li>a task only on one side is kept as it is;</li><li>if either side has <code>deleted: true</code>, the task is removed from the result (deletes win);</li><li>otherwise keep the version with the larger <code>updatedAt</code>; on a tie, keep the remote one.</li></ul><p>Then write <code>pendingOps(outbox, acked)</code> returning the outbox operations whose <code>opId</code> is not in the <code>acked</code> list, in order, with duplicates (same <code>opId</code>) kept only once.</p>',
      starter: `function mergeTasks(local, remote) {
  return local;
}

function pendingOps(outbox, acked) {
  return outbox;
}`,
      solution: `function mergeTasks(local, remote) {
  const byId = new Map();
  for (const t of local) byId.set(t.id, { l: t });
  for (const t of remote) byId.set(t.id, Object.assign(byId.get(t.id) || {}, { r: t }));
  const out = [];
  for (const { l, r } of byId.values()) {
    if ((l && l.deleted) || (r && r.deleted)) continue;
    if (!l) out.push(r); else if (!r) out.push(l);
    else out.push(l.updatedAt > r.updatedAt ? l : r);
  }
  return out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

function pendingOps(outbox, acked) {
  const done = new Set(acked), seen = new Set(), out = [];
  for (const op of outbox) {
    if (done.has(op.opId) || seen.has(op.opId)) continue;
    seen.add(op.opId); out.push(op);
  }
  return out;
}`,
      tests: `
        const local = [{ id: 'a', title: 'Ovens on', done: true, updatedAt: 5 }, { id: 'b', title: 'Check fridge', done: false, updatedAt: 2 }, { id: 'c', title: 'Mop floor', done: false, updatedAt: 1, deleted: true }, { id: 'd', title: 'Count float', done: true, updatedAt: 3 }];
        const remote = [{ id: 'a', title: 'Ovens on', done: false, updatedAt: 4 }, { id: 'b', title: 'Check fridge (2)', done: true, updatedAt: 6 }, { id: 'c', title: 'Mop floor', done: true, updatedAt: 9 }, { id: 'e', title: 'Unlock door', done: false, updatedAt: 1 }, { id: 'd', title: 'Count float', done: false, updatedAt: 3 }];
        test('merge', () => assertEqual(mergeTasks(local, remote), [{ id: 'a', title: 'Ovens on', done: true, updatedAt: 5 }, { id: 'b', title: 'Check fridge (2)', done: true, updatedAt: 6 }, { id: 'd', title: 'Count float', done: false, updatedAt: 3 }, { id: 'e', title: 'Unlock door', done: false, updatedAt: 1 }]));
        test('empty sides', () => { assertEqual(mergeTasks([], remote.slice(3, 4)), [remote[3]]); assertEqual(mergeTasks(local.slice(0, 1), []), [local[0]]); });
        test('pending ops', () => assertEqual(pendingOps([{ opId: 1, op: 'create a' }, { opId: 2, op: 'tick a' }, { opId: 2, op: 'tick a' }, { opId: 3, op: 'delete c' }], [1]), [{ opId: 2, op: 'tick a' }, { opId: 3, op: 'delete c' }]));
      `,
      hint: 'Pair local and remote by id, drop deleted ones, then compare updatedAt.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'cmob-track', title: 'Which track?',
      instructions: '<p>The bakery has one iOS developer, two Android developers who know Kotlin well, and wants both apps within two months, with the sync logic identical on both. The checklist UI is simple and should feel native. Which track fits best?</p>',
      options: [
        { text: 'Kotlin Multiplatform for the repository and sync engine, with SwiftUI and Compose screens.', why: 'Shares the risky logic (sync, conflicts) once, uses the team\'s Kotlin strength, and keeps native UIs that the iOS developer builds.' },
        { text: 'Two fully native apps with separate sync code.', why: 'Works, but the conflict and outbox logic would be written and debugged twice and could diverge.' },
        { text: 'Flutter for everything.', why: 'Possible, but nobody on the team knows Dart, and the native feel was a requirement.' },
        { text: 'A web page in a WebView.', why: 'Weak offline support and a non-native feel.' }
      ],
      answer: 0,
      hint: 'Share the logic that must be identical; keep the UI native.'
    }
  ],
  quiz: [
    { q: 'In an offline-first app, what does the UI read from?', options: ['The local database', 'The network on every screen', 'A text file'], answer: 0, explain: 'Sync feeds the database.' },
    { q: 'What is an outbox?', options: ['A table of pending changes to send when online', 'The email app', 'The trash'], answer: 0, explain: 'Survives crashes.' },
    { q: 'Why must sync operations be idempotent?', options: ['They may be sent more than once after a retry', 'To save battery', 'Because SQL requires it'], answer: 0, explain: 'Operation ids.' },
    { q: 'Which Android API schedules background sync with a network constraint?', options: ['WorkManager', 'Toast', 'RecyclerView'], answer: 0, explain: 'iOS: BackgroundTasks.' },
    { q: 'Why use UUIDs created on the device?', options: ['New tasks get stable ids even while offline', 'They are shorter', 'Servers cannot make ids'], answer: 0, explain: 'No collision with other devices.' }
  ],
  project: {
    id: 'cmob-project', title: 'Build the checklist app',
    kind: 'decision',
    instructions: '<p>Pick a track and build the offline-first checklist app. Write your plan: screens, local storage, outbox and sync, the conflict rule, background scheduling, tests and release.</p>',
    prompts: [{ label: 'Track, screens, storage and sync.', rows: 6 }, { label: 'Conflicts, tests and release.', rows: 4 }],
    checklist: ['Track chosen with a reason.', 'UI observes the local DB (@Query or Room Flow).', 'Outbox with operation ids; idempotent API.', 'Pull with a sync token; conflict rule as a tested function.', 'Background sync with connectivity constraints.', 'Offline, reconnect and two-device tests.', 'TestFlight or Play internal release.'],
    model: '<p>Track: KMP. <code>shared</code> holds <code>Task</code>, a SQLDelight database (tasks, outbox, sync_state), <code>TaskRepository</code> (exposes a <code>Flow</code> of tasks; every write also inserts an outbox row with a UUID <code>opId</code>) and <code>SyncEngine</code> (push outbox in order, delete acked rows, pull <code>/tasks?since=token</code>, merge with <code>mergeTasks</code>, store the new token). Android: Compose screens with a ViewModel collecting the Flow; WorkManager runs sync every 15 minutes with a network constraint and on app start. iOS: SwiftUI screens observing the Flow via SKIE; BGAppRefreshTask for background sync. The API stores processed opIds to ignore repeats. Tests: <code>commonTest</code> for merge and outbox replay (killed mid-sync); UI tests that tick a task in airplane mode and see it after reconnect. Release to TestFlight and the Play internal track for the two shops first.</p>',
    hint: 'Local database first; the network is a background job.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'In the dashboard capstone, filters belong in:', options: ['The URL search params', 'The query cache', 'A cookie'], answer: 0, explain: 'Shareable, refresh-proof views.' },
  { q: 'In both Vue and Angular capstones, the basket total is:', options: ['A computed value derived from the lines', 'Stored and updated by hand', 'Fetched from the server on every click'], answer: 0, explain: 'computed() in both.' },
  { q: 'In the Next.js capstone, a server action must:', options: ['Authenticate, authorise, validate, then write', 'Trust the button being hidden', 'Run in the browser'], answer: 0, explain: 'It is a public endpoint.' },
  { q: 'In a layered API, HTTP status codes are chosen by:', options: ['The controller or a global error handler', 'The repository', 'The database'], answer: 0, explain: 'Services throw domain errors.' },
  { q: 'An offline-first app keeps pending changes in:', options: ['An outbox table', 'Memory only', 'The App Store'], answer: 0, explain: 'Replayed when online.' }
);

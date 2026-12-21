// Frameworks, Libraries & Tools · Chapter 10 · Vue in depth (exercises marked "dom" run the real Vue 3, Vue Router and Pinia)
var VUE_NOTE = '<p class="muted">In a Vite project this would be a <code>.vue</code> file with <code>&lt;script setup&gt;</code>. Here the same component is written as an object with <code>setup()</code> and a <code>template</code> string, which the real Vue compiler turns into the same code in the browser.</p>';

window.LESSONS.push({
  id: 'vue-templates',
  title: 'Vue: templates and directives',
  summary: 'Vue\'s HTML-based templates: text interpolation, v-bind, v-on, v-if/v-show, v-for with keys, v-model, and how the template compiler turns them into a render function.',
  sections: [
    { heading: 'The problem', html: `<p>A designer who knows HTML and CSS wants to edit a product card without learning JSX. A Vue template is valid-looking HTML with a few special attributes, so designers and backend developers can read and change it, while the compiler still produces fast update code.</p>` },
    { heading: 'How it works', html: `<ul><li><code>{{ expression }}</code> prints a value (escaped).</li><li><code>v-bind:attr</code> or <code>:attr</code> binds an attribute to an expression: <code>:src="product.photo"</code>, <code>:disabled="!inStock"</code>. <code>:class</code> and <code>:style</code> accept objects and arrays: <code>:class="{ sale: onSale, sold: !inStock }"</code>.</li><li><code>v-on:event</code> or <code>@event</code> listens: <code>@click="add(product)"</code>, with modifiers <code>@submit.prevent</code>, <code>@keyup.enter</code>.</li><li><code>v-if</code> / <code>v-else-if</code> / <code>v-else</code> add or remove elements; <code>v-show</code> only toggles CSS <code>display</code>.</li><li><code>v-for="item in items" :key="item.id"</code> repeats an element.</li><li><code>v-model</code> two-way binds form inputs (<code>v-model.trim</code>, <code>v-model.number</code>).</li></ul><p>Edit the template in the widget: real Vue renders it, and you can see the render function its compiler produces.</p>` },
    { heading: 'Under the hood', html: `<p>Vue's compiler parses the template into an AST and generates a <b>render function</b> that returns virtual nodes. It also marks what is static and what is dynamic: static subtrees are hoisted and created once, and each dynamic node gets a <b>patch flag</b> ("only the text changes", "only the class changes"). At runtime the diff skips everything static and checks only flagged bindings. In a Vite project this compilation happens at build time (<code>@vitejs/plugin-vue</code>); the browser build used in these lessons compiles at run time with the same compiler.</p>` },
    { heading: 'Worked example', html: `<pre><code>&lt;template&gt;
  &lt;article class="card" :class="{ sale: product.onSale, sold: !product.stock }"&gt;
    &lt;img :src="product.photo" :alt="product.name"&gt;
    &lt;h3&gt;{{ product.name }}&lt;/h3&gt;
    &lt;p v-if="product.stock &gt; 5"&gt;In stock&lt;/p&gt;
    &lt;p v-else-if="product.stock &gt; 0"&gt;Only {{ product.stock }} left&lt;/p&gt;
    &lt;p v-else&gt;Sold out&lt;/p&gt;
    &lt;ul&gt;&lt;li v-for="tag in product.tags" :key="tag"&gt;{{ tag }}&lt;/li&gt;&lt;/ul&gt;
    &lt;input v-model.number="qty" type="number" min="1"&gt;
    &lt;button :disabled="!product.stock" @click="$emit('add', product, qty)"&gt;Add&lt;/button&gt;
  &lt;/article&gt;
&lt;/template&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>Volar (the Vue language tools behind the official VS Code extension) type-checks templates against your TypeScript props. ESLint's <code>eslint-plugin-vue</code> flags missing keys and <code>v-if</code> together with <code>v-for</code>. Vue also supports JSX/TSX render functions for the rare cases templates are awkward. Petite-vue and Alpine.js use the same directive style for sprinkling behaviour on server-rendered pages.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><code>v-if</code> and <code>v-for</code> on the same element (filter in a computed instead).</li><li>Forgetting <code>:</code>, so <code>disabled="isBusy"</code> passes the literal string.</li><li>Using the index as key in lists that change.</li><li><code>v-show</code> for content that is rarely shown and expensive to render (use <code>v-if</code>), or <code>v-if</code> for something toggled constantly (use <code>v-show</code>).</li><li>Complex logic inside templates instead of computed properties.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Keep templates declarative; move logic into computed properties and methods.</li><li>Always key <code>v-for</code> with stable ids.</li><li>Use modifiers (<code>.prevent</code>, <code>.trim</code>, <code>.number</code>) instead of manual code.</li><li>Use the shorthands <code>:</code> and <code>@</code> consistently.</li></ol>` }
  ],
  recap: [
    '{{ }} prints values; :attr binds attributes; @event listens.',
    'v-if adds/removes; v-show toggles display.',
    'v-for needs a stable :key; v-model binds inputs two ways.',
    'The compiler generates a render function with patch flags.',
    'Move logic out of templates into computed properties.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'vt-card', title: 'A product card template',
      instructions: VUE_NOTE + '<p>Finish the <code>ProductCard</code> template for the <code>product</code> prop <code>{ name, price, stock, tags }</code>:</p><ul><li><code>&lt;h3&gt;</code> with the name,</li><li>the root <code>&lt;article class="card"&gt;</code> also gets class <code>sold</code> when <code>stock</code> is 0 (use <code>:class</code>),</li><li><code>&lt;p class="stock"&gt;</code> saying <code>In stock</code> when stock &gt; 5, <code>Only N left</code> when 1–5, <code>Sold out</code> when 0 (<code>v-if</code>/<code>v-else-if</code>/<code>v-else</code>),</li><li>one <code>&lt;li&gt;</code> per tag with <code>:key</code>,</li><li>a button disabled when sold out.</li></ul>',
      html: '<div id="app"></div>',
      starter: `import { createApp } from 'vue';

const ProductCard = {
  props: ['product'],
  template: \`
    <article class="card">
      <h3>name here</h3>
    </article>\`
};

createApp({
  components: { ProductCard },
  template: \`<ProductCard :product="{ name: 'Mug', price: 12, stock: 3, tags: ['kitchen', 'gift'] }" />\`
}).mount('#app');`,
      solution: `import { createApp } from 'vue';

const ProductCard = {
  props: ['product'],
  template: \`
    <article class="card" :class="{ sold: product.stock === 0 }">
      <h3>{{ product.name }}</h3>
      <p class="stock" v-if="product.stock > 5">In stock</p>
      <p class="stock" v-else-if="product.stock > 0">Only {{ product.stock }} left</p>
      <p class="stock" v-else>Sold out</p>
      <ul><li v-for="t in product.tags" :key="t">{{ t }}</li></ul>
      <button :disabled="product.stock === 0">Add</button>
    </article>\`
};

createApp({
  components: { ProductCard },
  template: \`<ProductCard :product="{ name: 'Mug', price: 12, stock: 3, tags: ['kitchen', 'gift'] }" />\`
}).mount('#app');`,
      tests: `
        const card = p => render(ProductCard, { product: p }).el;
        test('name and tags', () => { const el = card({ name: 'Mug', price: 12, stock: 3, tags: ['kitchen', 'gift'] }); assertEqual(el.querySelector('h3').textContent, 'Mug'); assertEqual([...el.querySelectorAll('li')].map(l => l.textContent), ['kitchen', 'gift']); });
        test('stock messages', () => { assertEqual(card({ name: 'A', stock: 9, tags: [] }).querySelector('.stock').textContent, 'In stock'); assertEqual(card({ name: 'A', stock: 2, tags: [] }).querySelector('.stock').textContent, 'Only 2 left'); assertEqual(card({ name: 'A', stock: 0, tags: [] }).querySelector('.stock').textContent, 'Sold out'); });
        test('sold class and disabled button', () => { const el = card({ name: 'A', stock: 0, tags: [] }); assert(el.querySelector('article').classList.contains('sold'), 'Add the sold class.'); assert(el.querySelector('button').disabled, 'Disable the button.'); const ok = card({ name: 'B', stock: 4, tags: [] }); assert(!ok.querySelector('article').classList.contains('sold')); assert(!ok.querySelector('button').disabled); });
      `,
      hint: ':class="{ sold: product.stock === 0 }", three <p> with v-if / v-else-if / v-else, v-for with :key.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'vt-directive', title: 'Which directive?',
      instructions: '<p>Match each need to the directive that does it.</p>',
      buckets: ['v-if', 'v-show', 'v-model', ':class'],
      items: [
        { text: 'An admin panel most users never see', bucket: 'v-if', why: 'Not rendered at all unless needed.' },
        { text: 'A dropdown opened and closed many times a minute', bucket: 'v-show', why: 'Cheap CSS toggle; stays in the DOM.' },
        { text: 'A search input that must update searchText', bucket: 'v-model', why: 'Two-way binding.' },
        { text: 'Highlight the active tab', bucket: ':class', why: 'Object syntax: { active: tab === current }.' },
        { text: 'An error message only when validation fails', bucket: 'v-if', why: 'Conditional rendering.' },
        { text: 'Checkbox bound to settings.darkMode', bucket: 'v-model', why: 'Works on checkboxes and selects too.' }
      ],
      hint: 'v-if renders or not; v-show hides with CSS.'
    }
  ],
  quiz: [
    { q: ':disabled="busy" is short for:', options: ['v-bind:disabled="busy"', 'v-on:disabled', 'v-model:disabled'], answer: 0, explain: ': is v-bind.' },
    { q: 'v-show differs from v-if because it:', options: ['Keeps the element and toggles display', 'Removes the element', 'Only works on lists'], answer: 0, explain: 'Cheap toggling.' },
    { q: '@submit.prevent does what?', options: ['Listens to submit and calls preventDefault', 'Prevents all events', 'Disables the form'], answer: 0, explain: 'An event modifier.' },
    { q: 'Why not use v-if and v-for on the same element?', options: ['Precedence is confusing; filter in a computed instead', 'It is a syntax error', 'It is slower to type'], answer: 0, explain: 'v-if runs first in Vue 3.' },
    { q: 'Vue\'s compiler marks dynamic nodes with:', options: ['Patch flags', 'Keys', 'Refs'], answer: 0, explain: 'Static parts are skipped.' }
  ],
  project: {
    id: 'vt-project', title: 'Convert a jQuery widget to a Vue template',
    kind: 'decision',
    instructions: '<p>An old jQuery "notifications dropdown" builds HTML strings, toggles <code>.open</code>, shows a count badge, greys out read items and has a "mark all read" button. Write the Vue template and list the data and computed properties it needs.</p>',
    prompts: [{ label: 'Template.', rows: 8 }, { label: 'Data, computed and methods.', rows: 4 }],
    checklist: ['open flag with v-show or v-if.', 'Badge from a computed unread count, hidden at 0.', 'v-for with :key and :class for read items.', '@click handlers for toggle, mark one and mark all.', 'No manual DOM code.'],
    model: '<pre>&lt;div class="notif"&gt;\n  &lt;button @click="open = !open"&gt;🔔 &lt;span v-if="unread" class="badge"&gt;{{ unread }}&lt;/span&gt;&lt;/button&gt;\n  &lt;ul v-show="open"&gt;\n    &lt;li v-for="n in items" :key="n.id" :class="{ read: n.read }" @click="n.read = true"&gt;{{ n.text }}&lt;/li&gt;\n  &lt;/ul&gt;\n  &lt;button v-if="unread" @click="markAll"&gt;Mark all read&lt;/button&gt;\n&lt;/div&gt;</pre><p>State: <code>open = ref(false)</code>, <code>items = ref([...])</code>. Computed: <code>unread = items.filter(n =&gt; !n.read).length</code>. Method: <code>markAll()</code> sets every <code>read</code> to true (Vue tracks the mutation).</p>',
    hint: 'State, a computed count, and directives.'
  }
});

window.LESSONS.push({
  id: 'vue-reactivity',
  title: 'Vue: reactivity with ref, reactive, computed and watch',
  summary: 'How Vue knows what changed: refs and reactive proxies, computed values that cache, watchers for side effects, and the traps (destructuring, replacing reactive objects).',
  sections: [
    { heading: 'The problem', html: `<p>In React you replace state objects so the framework notices. In Vue you can write <code>cart.items.push(item)</code> and the screen updates. That is not magic: Vue wraps your data in proxies that record who reads each property and notify them when it is written. Understanding the proxy explains Vue's few reactivity traps.</p>` },
    { heading: 'How it works', html: `<ul><li><code>ref(value)</code> wraps any value in an object with a <code>.value</code> property. In templates refs are unwrapped automatically (<code>{{ count }}</code>); in script you write <code>count.value</code>.</li><li><code>reactive(object)</code> returns a deep Proxy of an object: <code>state.items.push(x)</code> is tracked.</li><li><code>computed(() =&gt; ...)</code> derives a value, caches it, and recomputes only when something it read changes.</li><li><code>watch(source, (newVal, oldVal) =&gt; ...)</code> runs side effects when a source changes (saving to localStorage, fetching); <code>watchEffect</code> tracks whatever it reads automatically.</li><li>Many teams use <code>ref</code> everywhere for consistency (the official recommendation).</li></ul><p>The 3D lab follows one write through Vue's dependency graph, and a destructuring bug that silently disconnects it.</p>` },
    { heading: 'Under the hood', html: `<p><code>reactive()</code> returns a <code>Proxy</code>. Its <code>get</code> trap calls <b>track</b>(target, key): if an effect (a component render, a computed, a watcher) is currently running, it is recorded as depending on that key. Its <code>set</code> trap calls <b>trigger</b>(target, key), which schedules every recorded effect. A <code>ref</code> does the same with a getter/setter on <code>.value</code>. Component re-renders are queued and flushed once per tick, so ten writes cause one render. Destructuring (<code>const { count } = state</code>) copies the current value out of the proxy, so later reads are plain numbers that nothing tracks; <code>toRefs</code> keeps the link.</p>` },
    { heading: 'Worked example', html: `<pre><code>import { ref, reactive, computed, watch } from 'vue';

const items = ref([]);                                  // ref holding an array
const coupon = ref('');
const subtotal = computed(() =&gt; items.value.reduce((s, i) =&gt; s + i.price * i.qty, 0));
const discount = computed(() =&gt; coupon.value === 'SAVE10' ? subtotal.value * 0.1 : 0);
const total = computed(() =&gt; subtotal.value - discount.value);

function add(p) { items.value.push({ ...p, qty: 1 }); }   // mutation is fine in Vue

watch(items, (now) =&gt; localStorage.setItem('cart', JSON.stringify(now)), { deep: true });

const form = reactive({ email: '', agree: false });
const { email } = form;          // ✗ email is now a plain string, not reactive
const { agree } = toRefs(form);  // ✓ agree.value stays linked to form.agree</code></pre>` },
    { heading: 'In real tools', html: `<p>Vue's reactivity package (<code>@vue/reactivity</code>) works without Vue components and is used on its own in some tools. Vue DevTools shows refs, reactive objects and computed values per component, and a timeline of state changes. Pinia stores are built on the same refs and computed. Angular signals, Solid signals and Svelte runes implement the same idea (track on read, trigger on write).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Destructuring a reactive object or props and losing reactivity.</li><li>Reassigning a <code>reactive</code> variable (<code>state = { ... }</code>) so the template still shows the old proxy.</li><li>Forgetting <code>.value</code> in script (or adding it in templates).</li><li>Side effects inside <code>computed</code> (it should only calculate).</li><li><code>watch</code> where a computed would do.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Prefer <code>ref</code>; use <code>toRefs</code> when you must destructure.</li><li>Derive with <code>computed</code>; react to changes with <code>watch</code> only for side effects.</li><li>Mutate freely, but through the reactive object.</li><li>Use <code>shallowRef</code> for large immutable data (big API responses) to skip deep proxying.</li></ol>` }
  ],
  recap: [
    'ref wraps a value in .value; reactive proxies an object deeply.',
    'Reading tracks; writing triggers the effects that read it.',
    'computed caches derived values; watch runs side effects.',
    'Destructuring copies values out and breaks reactivity; use toRefs.',
    'Updates are batched into one render per tick.'
  ],
  exercises: [
    {
      id: 'vr-proxy', title: 'Build Vue\'s reactive() with a Proxy',
      instructions: '<p>Write <code>reactive(obj)</code> and <code>effect(fn)</code>. <code>reactive</code> returns a <code>Proxy</code> whose <code>get</code> records the running effect against that key and whose <code>set</code> re-runs the effects recorded for that key (only when the value changes). Track per key: changing <code>state.b</code> must not re-run an effect that only read <code>state.a</code>.</p>',
      starter: `let activeEffect = null;
const deps = new Map();   // key -> Set of effects (one object is enough here)

function reactive(obj) {

}

function effect(fn) {

}

const state = reactive({ a: 1, b: 2 });
effect(() => console.log('a is', state.a));
state.a = 5;   // logs: a is 5
state.b = 9;   // nothing`,
      solution: `let activeEffect = null;
const deps = new Map();   // key -> Set of effects (one object is enough here)

function reactive(obj) {
  return new Proxy(obj, {
    get(target, key) {
      if (activeEffect) {
        if (!deps.has(key)) deps.set(key, new Set());
        deps.get(key).add(activeEffect);
      }
      return target[key];
    },
    set(target, key, value) {
      if (target[key] === value) return true;
      target[key] = value;
      (deps.get(key) || []).forEach(run => run());
      return true;
    }
  });
}

function effect(fn) {
  const run = () => { const prev = activeEffect; activeEffect = run; try { fn(); } finally { activeEffect = prev; } };
  run();
}

const state = reactive({ a: 1, b: 2 });
effect(() => console.log('a is', state.a));
state.a = 5;   // logs: a is 5
state.b = 9;   // nothing`,
      tests: `
        test('tracks and triggers', () => { deps.clear(); const s = reactive({ a: 1 }); const seen = []; effect(() => seen.push(s.a)); s.a = 2; assertEqual(seen, [1, 2]); });
        test('per key', () => { deps.clear(); const s = reactive({ x: 0, y: 0 }); let n = 0; effect(() => { s.x; n++; }); s.y = 5; assertEqual(n, 1); s.x = 1; assertEqual(n, 2); });
        test('same value skipped', () => { deps.clear(); const s = reactive({ v: 1 }); let n = 0; effect(() => { s.v; n++; }); s.v = 1; assertEqual(n, 1); });
        test('plain reads outside effects', () => { deps.clear(); const s = reactive({ q: 1 }); s.q; assertEqual(deps.has('q'), false); });
      `,
      hint: 'In get: if activeEffect, add it to deps for that key. In set: write, then run deps for that key.'
    },
    {
      kind: 'dom', id: 'vr-cart', title: 'A reactive cart in real Vue',
      instructions: VUE_NOTE + '<p>In <code>Cart</code>\'s <code>setup()</code>: an <code>items</code> ref (empty array), a <code>coupon</code> ref (<code>\'\'</code>), computed <code>subtotal</code> (sum of price × qty), computed <code>total</code> (10% off when coupon is <code>SAVE10</code>), an <code>add(product)</code> that pushes <code>{ ...product, qty: 1 }</code> or increments qty if already there, and a <code>watch</code> on <code>items</code> (deep) that pushes the item count to a <code>history</code> array (also returned). Return them all.</p>',
      html: '<div id="app"></div>',
      starter: `import { createApp, ref, computed, watch } from 'vue';

const Cart = {
  setup() {
    return {};
  },
  template: \`<p>Total: {{ total }}</p>\`
};

window.vm = createApp(Cart).mount('#app');`,
      solution: `import { createApp, ref, computed, watch } from 'vue';

const Cart = {
  setup() {
    const items = ref([]);
    const coupon = ref('');
    const history = [];
    const subtotal = computed(() => items.value.reduce((s, i) => s + i.price * i.qty, 0));
    const total = computed(() => (coupon.value === 'SAVE10' ? subtotal.value * 0.9 : subtotal.value));
    function add(p) {
      const found = items.value.find(i => i.id === p.id);
      if (found) found.qty++;
      else items.value.push({ ...p, qty: 1 });
    }
    watch(items, now => history.push(now.reduce((s, i) => s + i.qty, 0)), { deep: true, flush: 'sync' });
    return { items, coupon, subtotal, total, add, history };
  },
  template: \`<p>Total: {{ total }}</p>\`
};

window.vm = createApp(Cart).mount('#app');`,
      tests: `
        const { vm } = render(Cart);
        test('add and merge', () => { vm.add({ id: 1, price: 10 }); vm.add({ id: 2, price: 5 }); vm.add({ id: 1, price: 10 }); assertEqual(vm.items.map(i => i.qty), [2, 1]); assertEqual(vm.subtotal, 25); });
        test('coupon', () => { vm.coupon = 'SAVE10'; assertEqual(vm.total, 22.5); vm.coupon = ''; assertEqual(vm.total, 25); });
        test('watch saw changes', () => assert(vm.history.length >= 1 && vm.history[vm.history.length - 1] === 3, 'The watcher should have recorded the item count (3). Tip: watch(items, fn, { deep: true, flush: "sync" }) runs right away.'));
      `,
      hint: 'computed(() => items.value.reduce(...)); watch(items, fn, { deep: true, flush: \'sync\' }) so the checks see it immediately.'
    }
  ],
  quiz: [
    { q: 'In <script>, how do you read a ref count?', options: ['count.value', 'count', 'count()'], answer: 0, explain: 'Templates unwrap it for you.' },
    { q: 'Why does const { email } = reactiveForm lose reactivity?', options: ['It copies the current value out of the proxy', 'email is private', 'Vue forbids destructuring'], answer: 0, explain: 'Use toRefs.' },
    { q: 'computed vs watch:', options: ['computed derives a value; watch runs side effects', 'They are the same', 'watch is cached'], answer: 0, explain: 'Pick computed when you need a value.' },
    { q: 'How does Vue know a template depends on state.total?', options: ['The proxy\'s get trap records the running render effect', 'You list dependencies', 'It diffs all state'], answer: 0, explain: 'track on read.' },
    { q: 'items.value.push(x) in Vue:', options: ['Triggers an update', 'Is ignored', 'Throws'], answer: 0, explain: 'Proxies track mutations.' }
  ],
  project: {
    id: 'vr-project', title: 'Debug "the screen does not update"',
    kind: 'decision',
    instructions: '<p>Three Vue bug reports: (1) <code>const { user } = props</code> then <code>{{ user.name }}</code> never updates when the parent changes user; (2) <code>let state = reactive({ list: [] })</code> and later <code>state = reactive({ list: data })</code>; (3) a <code>computed</code> that calls <code>fetch</code> to load prices. Explain and fix each.</p>',
    prompts: [{ label: 'Cause and fix for each.', rows: 6 }],
    checklist: ['(1) destructuring props loses reactivity: use props.user or toRefs (or Vue 3.5 reactive props destructure in script setup).', '(2) reassigning the variable replaces the proxy the template uses: mutate state.list or use a ref.', '(3) computed must be pure: use a watch or a data library for fetching.', 'Each fix explained by how tracking works.'],
    model: '<p>(1) The destructured <code>user</code> is a snapshot; read <code>props.user</code>, use <code>toRefs(props)</code>, or in <code>&lt;script setup&gt;</code> with Vue 3.5+ destructure via <code>defineProps</code>, which the compiler keeps reactive. (2) The template holds the first proxy; assign <code>state.list = data</code>, or use <code>const list = ref([])</code> and <code>list.value = data</code>. (3) Computed should be synchronous and pure; move the request into <code>watch(productIds, load, { immediate: true })</code> or a query library, store the result in a ref.</p>',
    hint: 'Proxies track property access on the proxy itself.'
  }
});

window.LESSONS.push({
  id: 'vue-components',
  title: 'Vue: components, props, emits and slots',
  summary: 'Single-file components, declaring props and emits, v-model on components, slots and scoped slots, and attribute fallthrough.',
  sections: [
    { heading: 'The problem', html: `<p>A star rating appears on product pages, review forms and admin tables. In forms it must work with <code>v-model</code> like a normal input; in tables it is read-only; one page wants custom star icons. A well-designed component handles all three through props, emits and slots.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>single-file component</b> (<code>.vue</code>) holds <code>&lt;script setup&gt;</code>, <code>&lt;template&gt;</code> and <code>&lt;style scoped&gt;</code>.</li><li><code>defineProps</code> declares inputs (with types, defaults, validation). Props are read-only in the child.</li><li><code>defineEmits</code> declares events; the child calls <code>emit('change', value)</code>, the parent listens with <code>@change</code>.</li><li><b>v-model on a component</b> = a <code>modelValue</code> prop plus an <code>update:modelValue</code> event (or <code>defineModel()</code> in Vue 3.4+, which does both).</li><li><b>Slots</b> let the parent pass template content: default slot, named slots (<code>#header</code>), and <b>scoped slots</b> where the child passes data back to the parent's template.</li><li>Attributes the child does not declare (class, id, aria-*) <b>fall through</b> to its root element.</li></ul><p>Follow the v-model round trip in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p><code>&lt;Rating v-model="score" /&gt;</code> compiles to <code>h(Rating, { modelValue: score, 'onUpdate:modelValue': v =&gt; score = v })</code>. Emitting is just calling a prop function whose name starts with <code>on</code>. Slots compile to functions the child calls with its data (<code>slots.item({ item })</code>), so a scoped slot is really a callback that returns virtual nodes, the same idea as React's render props. Scoped styles add a data attribute (<code>data-v-7a3f</code>) to the component's elements and rewrite its CSS selectors to match only them.</p>` },
    { heading: 'Worked example', html: `<pre><code>&lt;!-- StarRating.vue --&gt;
&lt;script setup lang="ts"&gt;
const model = defineModel&lt;number&gt;({ default: 0 });
const props = defineProps&lt;{ max?: number; readonly?: boolean }&gt;();
&lt;/script&gt;
&lt;template&gt;
  &lt;span class="stars"&gt;
    &lt;button v-for="n in (props.max ?? 5)" :key="n" :disabled="props.readonly"
            :aria-label="n + ' stars'" @click="model = n"&gt;
      &lt;slot name="star" :filled="n &lt;= model"&gt;{{ n &lt;= model ? '★' : '☆' }}&lt;/slot&gt;
    &lt;/button&gt;
  &lt;/span&gt;
&lt;/template&gt;

&lt;!-- parent --&gt;
&lt;StarRating v-model="review.score" /&gt;
&lt;StarRating :model-value="4" readonly&gt;
  &lt;template #star="{ filled }"&gt;&lt;Heart :full="filled" /&gt;&lt;/template&gt;
&lt;/StarRating&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>Vuetify, PrimeVue, Element Plus and Naive UI are component libraries built from exactly these pieces; their docs list props, events and slots for each component. Volar type-checks props and emits across files. Storybook supports Vue components. Headless libraries (Radix Vue / Reka UI) rely heavily on scoped slots.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Mutating a prop in the child (Vue warns); emit instead or use <code>defineModel</code>.</li><li>Not declaring emits, so they fall through as native listeners.</li><li>Passing large objects and mutating nested fields from the child (it works because of proxies, but hides who changes what).</li><li>Global CSS leaking into components; use scoped styles or CSS modules.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Declare props with types and defaults; declare all emits.</li><li>Use <code>defineModel</code> for v-model components.</li><li>Expose customisation through slots rather than many props.</li><li>Keep components small and focused; one per file.</li></ol>` }
  ],
  recap: [
    'Props in, emits out; props are read-only.',
    'v-model on a component = modelValue + update:modelValue (or defineModel).',
    'Slots pass template content; scoped slots pass data back.',
    'Undeclared attributes fall through to the root element.',
    'Scoped styles use data attributes to stay local.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'vc-rating', title: 'A v-model star rating',
      instructions: VUE_NOTE + '<p>Finish <code>StarRating</code>: props <code>modelValue</code> (number) and <code>max</code> (default 5), emits <code>update:modelValue</code>. Render <code>max</code> buttons with class <code>star</code>; button <i>n</i> shows <code>★</code> when <i>n</i> ≤ modelValue, otherwise <code>☆</code>, and clicking it emits <code>update:modelValue</code> with <i>n</i>. The parent uses <code>v-model</code>.</p>',
      html: '<div id="app"></div>',
      starter: `import { createApp, ref } from 'vue';

const StarRating = {
  props: { modelValue: Number },
  template: \`<span class="stars"></span>\`
};

const App = {
  components: { StarRating },
  setup() { return { score: ref(2) }; },
  template: \`<StarRating v-model="score" /> <p>Score: {{ score }}</p>\`
};

window.vm = createApp(App).mount('#app');`,
      solution: `import { createApp, ref } from 'vue';

const StarRating = {
  props: { modelValue: { type: Number, default: 0 }, max: { type: Number, default: 5 } },
  emits: ['update:modelValue'],
  template: \`
    <span class="stars">
      <button v-for="n in max" :key="n" class="star" @click="$emit('update:modelValue', n)">{{ n <= modelValue ? '★' : '☆' }}</button>
    </span>\`
};

const App = {
  components: { StarRating },
  setup() { return { score: ref(2) }; },
  template: \`<StarRating v-model="score" /> <p>Score: {{ score }}</p>\`
};

window.vm = createApp(App).mount('#app');`,
      tests: `
        test('renders stars', () => { const { el } = render(StarRating, { modelValue: 3 }); assertEqual([...el.querySelectorAll('.star')].map(b => b.textContent).join(''), '★★★☆☆'); });
        test('max prop', () => { const { el } = render(StarRating, { modelValue: 1, max: 3 }); assertEqual(el.querySelectorAll('.star').length, 3); });
        test('emits update:modelValue', () => { let got = null; const { el } = render(StarRating, { modelValue: 0, 'onUpdate:modelValue': v => { got = v; } }); el.querySelectorAll('.star')[3].click(); assertEqual(got, 4); });
        test('v-model in the parent', () => { const { el, vm } = render(App); el.querySelectorAll('.star')[4].click(); assertEqual(vm.score, 5); });
      `,
      hint: 'v-for="n in max", {{ n <= modelValue ? \'★\' : \'☆\' }}, @click="$emit(\'update:modelValue\', n)".'
    },
    {
      kind: 'scenario', type: 'choice', id: 'vc-mutate', title: 'The child edits its prop',
      instructions: '<p>A <code>TagInput</code> child does <code>props.tags.push(newTag)</code>. It works, but Vue DevTools shows the parent\'s state changing with no event, and a teammate cannot find where tags get added. Best fix?</p>',
      options: [
        { text: 'Emit an event (or use defineModel) and let the owner update its list', why: 'Data changes where it is owned; the flow is visible in DevTools and code.' },
        { text: 'Copy tags into local state in the child', why: 'Then the parent never learns about new tags.' },
        { text: 'Use a global variable', why: 'Hides the flow even more.' },
        { text: 'Nothing; it works', why: 'It works by accident of proxies and makes data flow untraceable.' }
      ],
      answer: 0,
      hint: 'Props down, events up, in Vue too.'
    }
  ],
  quiz: [
    { q: 'v-model on a custom component passes:', options: ['modelValue and listens for update:modelValue', 'value and input', 'Nothing'], answer: 0, explain: 'Or use defineModel.' },
    { q: 'A scoped slot lets:', options: ['The child pass data to the parent\'s slot template', 'The parent style the child', 'Two components share state'], answer: 0, explain: 'Like render props.' },
    { q: 'Attributes not declared as props:', options: ['Fall through to the root element', 'Are dropped', 'Cause errors'], answer: 0, explain: 'inheritAttrs controls it.' },
    { q: 'How does <style scoped> stay local?', options: ['A data attribute on elements and rewritten selectors', 'Shadow DOM', 'Inline styles'], answer: 0, explain: 'data-v-xxxx.' },
    { q: 'Why declare emits?', options: ['Documentation, validation, and to avoid native listener fallthrough', 'They are faster', 'Required by HTML'], answer: 0, explain: 'Clear component API.' }
  ],
  project: {
    id: 'vc-project', title: 'Design a DataTable component API',
    kind: 'decision',
    instructions: '<p>Design a Vue <code>DataTable</code> used in 20 admin pages: columns, rows, sorting, row selection (with v-model), custom cell rendering (status badges, action buttons), empty state and loading state.</p>',
    prompts: [{ label: 'Props, emits and v-models.', rows: 5 }, { label: 'Slots.', rows: 4 }],
    checklist: ['columns and rows props with types.', 'v-model:selected and v-model:sort (or emits).', 'Scoped slot per column for cells (#cell-status="{ row }").', '#empty and #loading slots.', 'No HTML string props.'],
    model: '<p>Props: <code>columns: { key, label, sortable? }[]</code>, <code>rows: T[]</code>, <code>rowKey</code>, <code>loading?</code>. Models: <code>v-model:selected</code> (array of keys), <code>v-model:sort</code> (<code>{ key, dir }</code>). Emits: <code>row-click</code>. Slots: <code>#cell-[key]="{ row, value }"</code> for custom cells (e.g. <code>&lt;template #cell-status="{ value }"&gt;&lt;Badge :status="value" /&gt;&lt;/template&gt;</code>), <code>#empty</code>, <code>#loading</code>, <code>#actions="{ row }"</code>. Sorting can be internal or controlled by the parent via the sort model.</p>',
    hint: 'Data via props, choices via v-model, presentation via scoped slots.'
  }
});

window.LESSONS.push({
  id: 'vue-lifecycle',
  title: 'Vue: lifecycle hooks, template refs and provide/inject',
  summary: 'onMounted, onUpdated and onUnmounted, getting DOM elements with template refs, and passing values deep down the tree with provide and inject.',
  sections: [
    { heading: 'The problem', html: `<p>A Vue component must draw a chart into a <code>&lt;canvas&gt;</code> after it exists, stop a polling timer when the user leaves, and read the current theme and user without receiving them as props through eight layers.</p>` },
    { heading: 'How it works', html: `<ul><li><code>setup()</code> (or <code>&lt;script setup&gt;</code>) runs once when the component is created.</li><li><code>onMounted</code>: the DOM exists; start libraries, measure, focus, start timers.</li><li><code>onUpdated</code>: after a re-render patched the DOM (rarely needed).</li><li><code>onUnmounted</code> (and <code>onBeforeUnmount</code>): clean up timers, listeners and library instances.</li><li><b>Template refs</b>: <code>&lt;canvas ref="canvas"&gt;</code> plus <code>const canvas = ref(null)</code> (or <code>useTemplateRef('canvas')</code>) gives you the element after mount.</li><li><b>provide/inject</b>: an ancestor <code>provide('theme', theme)</code>; any descendant <code>inject('theme')</code>. Provide a ref to keep it reactive.</li></ul><p>The widget runs a real Vue component and logs each hook as you update and unmount it.</p>` },
    { heading: 'Under the hood', html: `<p>Hooks registered in <code>setup</code> are stored on the component instance and called by the renderer at each phase. Unlike React, <code>setup</code> runs only once: reactivity, not re-running, keeps values fresh, so there is no dependency array. <code>watch</code> and <code>watchEffect</code> created in <code>setup</code> are stopped automatically on unmount. <code>provide</code> stores values on the instance; <code>inject</code> walks up the parent chain (via prototype-linked provides objects) to find the nearest one.</p>` },
    { heading: 'Worked example', html: `<pre><code>&lt;script setup&gt;
import { ref, onMounted, onUnmounted, inject } from 'vue';
import Chart from 'chart.js/auto';

const props = defineProps(['series']);
const canvas = ref(null);                  // template ref
const theme = inject('theme', ref('light'));  // default if no provider
let chart, timer;

onMounted(() =&gt; {
  chart = new Chart(canvas.value, { type: 'line', data: props.series });
  timer = setInterval(refresh, 30_000);
});
onUnmounted(() =&gt; { clearInterval(timer); chart.destroy(); });
&lt;/script&gt;
&lt;template&gt;&lt;canvas ref="canvas" :class="theme"&gt;&lt;/canvas&gt;&lt;/template&gt;

&lt;!-- App.vue --&gt;
&lt;script setup&gt;
const theme = ref('dark');
provide('theme', theme);
&lt;/script&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>VueUse offers composables that wrap lifecycle work safely: <code>useIntervalFn</code>, <code>useEventListener</code>, <code>useResizeObserver</code> (all clean up automatically). Router and Pinia are installed with <code>app.use()</code> and use provide/inject internally (<code>useRouter()</code>, <code>useStore()</code>). Nuxt adds hooks for server rendering (<code>onServerPrefetch</code>).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Accessing a template ref in <code>setup</code> before mount (it is <code>null</code>).</li><li>Starting timers or listeners without cleanup.</li><li>Providing a plain value and expecting updates (provide a ref or reactive object).</li><li>Using provide/inject for everything instead of props, hiding data flow.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Pair every start in <code>onMounted</code> with a stop in <code>onUnmounted</code>, or use VueUse.</li><li>Use injection keys (Symbols) and a default value.</li><li>Provide readonly refs plus explicit update functions.</li><li>Prefer props for direct parent-child data.</li></ol>` }
  ],
  recap: [
    'setup runs once; reactivity keeps values current.',
    'onMounted for DOM work, onUnmounted for cleanup.',
    'Template refs give you elements after mount.',
    'provide/inject passes values to any descendant.',
    'Provide refs to keep injected values reactive.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'vl-inject', title: 'Provide a theme, inject it anywhere',
      instructions: VUE_NOTE + '<p><code>App</code> owns a <code>theme</code> ref (<code>\'light\'</code>) and <b>provides</b> it under the key <code>\'theme\'</code>. <code>DeepButton</code> (rendered inside <code>Toolbar</code>, which takes no props) <b>injects</b> it and renders <code>&lt;button :class="theme"&gt;</code>. Also, in <code>DeepButton</code>, use a template ref and <code>onMounted</code> to set the button\'s <code>title</code> attribute to <code>"mounted"</code>.</p>',
      html: '<div id="app"></div>',
      starter: `import { createApp, ref, provide, inject, onMounted } from 'vue';

const DeepButton = {
  template: \`<button class="light">Save</button>\`
};

const Toolbar = { components: { DeepButton }, template: \`<nav><DeepButton /></nav>\` };

const App = {
  components: { Toolbar },
  setup() {
    return {};
  },
  template: \`<Toolbar />\`
};

window.vm = createApp(App).mount('#app');`,
      solution: `import { createApp, ref, provide, inject, onMounted } from 'vue';

const DeepButton = {
  setup() {
    const theme = inject('theme');
    const btn = ref(null);
    onMounted(() => { btn.value.title = 'mounted'; });
    return { theme, btn };
  },
  template: \`<button ref="btn" :class="theme">Save</button>\`
};

const Toolbar = { components: { DeepButton }, template: \`<nav><DeepButton /></nav>\` };

const App = {
  components: { Toolbar },
  setup() {
    const theme = ref('light');
    provide('theme', theme);
    return { theme };
  },
  template: \`<Toolbar />\`
};

window.vm = createApp(App).mount('#app');`,
      tests: `
        test('injected class', () => { const { el } = render(App); assertEqual(el.querySelector('button').className, 'light'); });
        test('provided ref stays reactive', () => { const { vm } = render(App); vm.theme = 'dark'; assertEqual(vm.theme, 'dark'); });
        test('onMounted with template ref', () => { const { el } = render(App); assertEqual(el.querySelector('button').title, 'mounted'); });
      `,
      hint: 'provide(\'theme\', theme) in App; inject(\'theme\') in DeepButton; const btn = ref(null) with ref="btn" in the template.'
    },
    {
      kind: 'scenario', type: 'order', id: 'vl-order', title: 'Lifecycle order',
      instructions: '<p>A component is created, updated once, then removed. Put the hooks in the order Vue calls them.</p>',
      items: ['setup()', 'onBeforeMount', 'onMounted', 'onBeforeUpdate', 'onUpdated', 'onBeforeUnmount', 'onUnmounted'],
      hint: 'Create, mount, update, unmount; "before" comes first each time.'
    }
  ],
  quiz: [
    { q: 'When is a template ref first available?', options: ['In onMounted', 'At the top of setup', 'Never in script'], answer: 0, explain: 'The DOM must exist.' },
    { q: 'How many times does setup run?', options: ['Once per component instance', 'Every render', 'Every second'], answer: 0, explain: 'Reactivity handles updates.' },
    { q: 'To keep an injected value reactive, provide:', options: ['A ref or reactive object', 'A plain string', 'A function only'], answer: 0, explain: 'Plain values are copied.' },
    { q: 'Where should a setInterval be cleared?', options: ['onUnmounted / onBeforeUnmount', 'onMounted', 'onUpdated'], answer: 0, explain: 'Or use useIntervalFn.' },
    { q: 'Vue\'s equivalent of React context is:', options: ['provide/inject', 'emits', 'slots'], answer: 0, explain: 'Ancestor to descendant.' }
  ],
  project: {
    id: 'vl-project', title: 'A map component with cleanup',
    kind: 'decision',
    instructions: '<p>Write the lifecycle plan for a <code>StoreMap</code> Vue component using Leaflet: it shows store pins from a <code>stores</code> prop, recentres when a <code>selected</code> prop changes, listens to window resize, and is shown in a tab that users switch often.</p>',
    prompts: [{ label: 'Hooks and watchers.', rows: 5 }, { label: 'Cleanup and performance.', rows: 3 }],
    checklist: ['Create the map in onMounted with a template ref.', 'watch(stores) updates markers; watch(selected) recentres.', 'Resize listener removed (or useEventListener).', 'map.remove() on unmount.', 'Consider KeepAlive or v-show for frequent tab switching.'],
    model: '<p><code>onMounted</code>: <code>map = L.map(el.value)</code>, add tile layer and markers. <code>watch(() =&gt; props.stores, redrawMarkers, { deep: true })</code>; <code>watch(() =&gt; props.selected, s =&gt; map.flyTo(s.coords))</code>. <code>useEventListener(window, \'resize\', () =&gt; map.invalidateSize())</code>. <code>onBeforeUnmount(() =&gt; map.remove())</code>. Because users switch tabs often, wrap the tab in <code>&lt;KeepAlive&gt;</code> (use <code>onActivated</code> to call <code>invalidateSize</code>) or use <code>v-show</code>, to avoid rebuilding the map each time.</p>',
    hint: 'Create once, watch props, destroy once.'
  }
});

window.LESSONS.push({
  id: 'vue-composition',
  title: 'Vue: the Composition API and composables (vs the Options API)',
  summary: 'The two ways to write Vue components, why the Composition API groups code by feature, and how composables share stateful logic across components.',
  sections: [
    { heading: 'The problem', html: `<p>A Vue 2 component has <code>data</code>, <code>computed</code>, <code>methods</code>, <code>watch</code> and <code>mounted</code> sections. Its search feature is split across all five, mixed with pagination and selection. Reusing "search" in another component meant mixins, which clash on names and hide where things come from.</p>` },
    { heading: 'How it works', html: `<ul><li>The <b>Options API</b> organises a component by option type: <code>data()</code>, <code>computed</code>, <code>methods</code>, <code>watch</code>, lifecycle methods, with <code>this</code>.</li><li>The <b>Composition API</b> uses functions inside <code>setup()</code> / <code>&lt;script setup&gt;</code>: <code>ref</code>, <code>computed</code>, <code>watch</code>, <code>onMounted</code>. Code can be grouped by feature.</li><li>A <b>composable</b> is a function (named <code>useX</code>) that uses those APIs and returns refs and functions: <code>useMouse()</code>, <code>useFetch(url)</code>, <code>useSearch(items)</code>. Each call creates its own state.</li><li>Both APIs are supported in Vue 3; new code and libraries mostly use the Composition API, and it has better TypeScript inference.</li></ul><p>Compare the same component written both ways in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>The Options API is implemented on top of the Composition API: Vue turns <code>data()</code> into <code>reactive()</code>, each computed option into <code>computed()</code>, and so on, then exposes them on a component proxy that <code>this</code> points to. A composable is a plain function; because it runs during <code>setup</code>, the lifecycle hooks it registers attach to the calling component (Vue tracks the "current instance" while setup runs, much like React tracks the current fiber for hooks).</p>` },
    { heading: 'Worked example', html: `<pre><code>// useSearch.js — a composable
import { ref, computed } from 'vue';
export function useSearch(items, fields) {
  const query = ref('');
  const results = computed(() =&gt; {
    const q = query.value.toLowerCase();
    return items.value.filter(i =&gt; fields.some(f =&gt; String(i[f]).toLowerCase().includes(q)));
  });
  return { query, results };
}

// ProductList.vue (script setup)
const products = ref([]);
const { query, results } = useSearch(products, ['name', 'brand']);
const { page, pageItems } = usePagination(results, 20);     // another composable

// The same search, Options API
export default {
  data: () =&gt; ({ products: [], query: '' }),
  computed: { results() { return this.products.filter(/* ... */); } }
};</code></pre>` },
    { heading: 'In real tools', html: `<p>VueUse provides 200+ composables (<code>useStorage</code>, <code>useDark</code>, <code>useDebounceFn</code>, <code>useIntersectionObserver</code>). Pinia setup stores are written like composables. Nuxt auto-imports composables from a <code>composables/</code> folder. React custom hooks and Angular's inject-based functions are the same idea in other frameworks.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Calling a composable outside <code>setup</code> (in a click handler), so lifecycle hooks have no component to attach to.</li><li>Composables that return plain values instead of refs, losing reactivity for the caller.</li><li>Mixing both APIs randomly in one component.</li><li>Expecting two components calling the same composable to share state (put shared state outside the function or in Pinia).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use <code>&lt;script setup&gt;</code> with the Composition API for new code.</li><li>Group code by feature; extract a composable when a feature is reused or long.</li><li>Accept refs (or getters) as composable arguments and return refs.</li><li>Name composables <code>useX</code> and keep them in <code>composables/</code>.</li></ol>` }
  ],
  recap: [
    'Options API groups by option type; Composition API groups by feature.',
    'Composables are useX functions returning refs and functions.',
    'Each composable call has its own state.',
    'Composables must be called during setup.',
    'Options API is built on the Composition API.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'vco-composable', title: 'Write a composable and use it twice',
      instructions: VUE_NOTE + '<p>Write <code>useToggle(initial = false)</code> returning <code>{ on, toggle }</code> where <code>on</code> is a ref. Use it in <code>Panel</code> (returned from setup) so each panel has its own state: the button (<code>class="t"</code>) toggles, and <code>&lt;p class="body" v-if="on"&gt;</code> shows the content. <code>App</code> renders two panels.</p>',
      html: '<div id="app"></div>',
      starter: `import { createApp, ref } from 'vue';

function useToggle(initial = false) {

}

const Panel = {
  props: ['title'],
  setup() {
    return {};
  },
  template: \`<section><button class="t">{{ title }}</button><p class="body">Content</p></section>\`
};

const App = { components: { Panel }, template: \`<Panel title="A" /><Panel title="B" />\` };

window.vm = createApp(App).mount('#app');`,
      solution: `import { createApp, ref } from 'vue';

function useToggle(initial = false) {
  const on = ref(initial);
  const toggle = () => { on.value = !on.value; };
  return { on, toggle };
}

const Panel = {
  props: ['title'],
  setup() {
    const { on, toggle } = useToggle(false);
    return { on, toggle };
  },
  template: \`<section><button class="t" @click="toggle">{{ title }}</button><p class="body" v-if="on">Content</p></section>\`
};

const App = { components: { Panel }, template: \`<Panel title="A" /><Panel title="B" />\` };

window.vm = createApp(App).mount('#app');`,
      tests: `
        test('composable works alone', () => { const t = useToggle(); assertEqual(t.on.value, false); t.toggle(); assertEqual(t.on.value, true); assertEqual(useToggle(true).on.value, true); });
        test('panel starts closed', () => { const { el } = render(Panel, { title: 'X' }); assert(!el.querySelector('.body'), 'Hide the body at first.'); });
        test('each panel has its own state', () => { const a = render(Panel, { title: 'A' }), b = render(Panel, { title: 'B' }); a.el.querySelector('.t').click(); assertEqual([a.vm.on, b.vm.on], [true, false]); });
      `,
      hint: 'const on = ref(initial); return { on, toggle: () => { on.value = !on.value } }.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'vco-map', title: 'Options API → Composition API',
      instructions: '<p>Where does each Options API piece go in the Composition API?</p>',
      buckets: ['ref / reactive', 'computed()', 'a plain function', 'onMounted()'],
      items: [
        { text: 'data() { return { query: "" } }', bucket: 'ref / reactive', why: 'const query = ref("").' },
        { text: 'computed: { results() {...} }', bucket: 'computed()', why: 'const results = computed(() => ...).' },
        { text: 'methods: { clear() {...} }', bucket: 'a plain function', why: 'function clear() {...}.' },
        { text: 'mounted() {...}', bucket: 'onMounted()', why: 'Lifecycle function.' },
        { text: 'data() { return { form: { email: "", agree: false } } }', bucket: 'ref / reactive', why: 'reactive({...}) or ref({...}).' }
      ],
      hint: 'Every option has a function equivalent.'
    }
  ],
  quiz: [
    { q: 'The main advantage of the Composition API is:', options: ['Grouping and reusing logic by feature', 'It is the only API in Vue 3', 'It removes templates'], answer: 0, explain: 'Also better TypeScript.' },
    { q: 'A composable is:', options: ['A useX function using reactivity APIs and returning refs', 'A component', 'A plugin'], answer: 0, explain: 'Like React custom hooks.' },
    { q: 'Two components call useCounter(). Their counts are:', options: ['Independent', 'Shared', 'Undefined'], answer: 0, explain: 'Unless state lives outside the function.' },
    { q: 'Mixins were replaced because:', options: ['Names clash and sources are hidden', 'They were slow', 'They needed TypeScript'], answer: 0, explain: 'Composables are explicit.' },
    { q: 'Where must composables with lifecycle hooks be called?', options: ['During setup', 'In click handlers', 'In templates'], answer: 0, explain: 'They attach to the current instance.' }
  ],
  project: {
    id: 'vco-project', title: 'Extract composables from a big component',
    kind: 'decision',
    instructions: '<p>An Options API <code>OrdersPage</code> (700 lines) handles: loading orders from an API with loading/error, search, filters by status, pagination, row selection, auto-refresh every 60 s, and saving filter choices in the URL. Plan the Composition API version.</p>',
    prompts: [{ label: 'Composables and what each returns.', rows: 6 }, { label: 'How OrdersPage uses them.', rows: 3 }],
    checklist: ['useOrders (data, loading, error, refresh).', 'useSearch / useFilters / usePagination chained on refs.', 'useSelection.', 'useIntervalFn for auto-refresh with cleanup.', 'URL sync via useRouteQuery or a watch on route.query.'],
    model: '<p><code>useOrders()</code> → <code>{ orders, loading, error, refresh }</code>; <code>useFilters(orders)</code> → <code>{ status, filtered }</code>; <code>useSearch(filtered, [\'customer\', \'id\'])</code> → <code>{ query, results }</code>; <code>usePagination(results, 25)</code> → <code>{ page, pageItems, pages }</code>; <code>useSelection(pageItems)</code> → <code>{ selected, toggle, allSelected }</code>; <code>useIntervalFn(refresh, 60_000)</code>; <code>useRouteQuery(\'status\')</code> from VueUse router binds the filter to the URL. OrdersPage becomes ~60 lines wiring these together, each composable unit-tested on its own.</p>',
    hint: 'One composable per feature, chained through refs.'
  }
});

window.LESSONS.push({
  id: 'vue-router',
  title: 'Vue Router: routes, nested views and guards',
  summary: 'Client-side routing in Vue: route records, dynamic params, nested routes with RouterView, navigation in code, navigation guards for auth, and lazy-loaded route components.',
  sections: [
    { heading: 'The problem', html: `<p>A Vue shop needs URLs for every page (<code>/products/42</code>, <code>/account/orders</code>) so users can bookmark and share them, the back button works, and only logged-in users can open account pages. All without full page reloads.</p>` },
    { heading: 'How it works', html: `<ul><li><code>createRouter({ history, routes })</code> with <code>createWebHistory()</code> (clean URLs; the server must return index.html for all paths) or <code>createWebHashHistory()</code>.</li><li>A <b>route record</b>: <code>{ path: '/products/:id', name: 'product', component: ProductPage, props: true }</code>. <code>:id</code> is a <b>param</b>.</li><li><code>&lt;RouterView /&gt;</code> renders the matched component; <code>&lt;RouterLink :to="{ name: 'product', params: { id } }"&gt;</code> navigates.</li><li><b>Nested routes</b> (<code>children</code>) render inside a parent's own <code>&lt;RouterView /&gt;</code>: an account layout with tabs.</li><li><code>useRoute()</code> reads params and query; <code>useRouter().push(...)</code> navigates in code.</li><li><b>Navigation guards</b>: <code>router.beforeEach((to) =&gt; ...)</code> can return <code>false</code>, a redirect, or nothing to continue. Route <code>meta</code> marks pages (<code>meta: { requiresAuth: true }</code>).</li><li><b>Lazy routes</b>: <code>component: () =&gt; import('./AdminPage.vue')</code> splits the code per page.</li></ul>` },
    { heading: 'Under the hood', html: `<p>The router compiles each path into a matcher with a score (static segments beat params, params beat wildcards), so <code>/products/new</code> wins over <code>/products/:id</code>. On navigation it resolves the target, runs guards in order (global <code>beforeEach</code>, per-route <code>beforeEnter</code>, in-component guards, <code>beforeResolve</code>), loads lazy components, then updates a reactive <code>currentRoute</code> ref and calls <code>history.pushState</code>. <code>RouterView</code> simply renders <code>currentRoute.matched[depth].component</code>. Back/forward fire <code>popstate</code>, which goes through the same pipeline.</p>` },
    { heading: 'Worked example', html: `<pre><code>const routes = [
  { path: '/', component: Home },
  { path: '/products/:id(\\\\d+)', name: 'product', component: ProductPage, props: true },
  { path: '/account', component: AccountLayout, meta: { requiresAuth: true },
    children: [
      { path: '', redirect: { name: 'orders' } },
      { path: 'orders', name: 'orders', component: () =&gt; import('./Orders.vue') },
      { path: 'settings', name: 'settings', component: () =&gt; import('./Settings.vue') }
    ] },
  { path: '/:pathMatch(.*)*', component: NotFound }
];
const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach((to) =&gt; {
  const auth = useAuth();
  if (to.meta.requiresAuth &amp;&amp; !auth.user) return { name: 'login', query: { next: to.fullPath } };
});</code></pre>` },
    { heading: 'In real tools', html: `<p>Nuxt generates routes from the <code>pages/</code> folder (file-based routing) on top of Vue Router. Unplugin Vue Router adds typed file-based routes to plain Vite apps. Vue DevTools shows the current route and the navigation timeline. React Router and TanStack Router (Chapter 14) and the Angular Router (Chapter 11) have the same concepts: these are <i>client</i> routers, unlike server routers such as Express Router (Chapter 16).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Using <code>createWebHistory</code> without configuring the server fallback, so refreshing <code>/account</code> gives a 404.</li><li>Reusing a component across <code>/products/1</code> → <code>/products/2</code> and not reacting to the param change (watch the param, or key the RouterView).</li><li>Relying on guards alone for security (the API must check auth too).</li><li>Importing every page eagerly.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Name routes and navigate by name.</li><li>Use <code>props: true</code> so pages receive params as props.</li><li>Lazy-load route components.</li><li>Put auth rules in <code>meta</code> and one global guard; enforce on the server too.</li></ol>` }
  ],
  recap: [
    'Routes map paths (with :params) to components.',
    'RouterView renders the match; RouterLink and router.push navigate.',
    'Nested routes render in a parent\'s RouterView.',
    'Guards can cancel or redirect navigation; use meta for rules.',
    'Lazy-load pages; server fallback for history mode.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'vrt-routes', title: 'Routes, params and an auth guard with the real Vue Router',
      instructions: VUE_NOTE + '<p>Complete <code>routes</code> and the guard:</p><ul><li><code>/</code> → <code>Home</code> (name <code>home</code>),</li><li><code>/products/:id</code> → <code>Product</code> (name <code>product</code>, <code>props: true</code>),</li><li><code>/account</code> → <code>Account</code> (name <code>account</code>, <code>meta: { requiresAuth: true }</code>),</li><li><code>/login</code> → <code>Login</code> (name <code>login</code>).</li></ul><p>Write <code>authGuard(to, user)</code> returning <code>{ name: \'login\', query: { next: to.fullPath } }</code> when the route requires auth and there is no user, otherwise <code>true</code>. The router uses it in <code>beforeEach</code>.</p>',
      html: '<div id="app"></div>',
      starter: `import { createApp } from 'vue';
import { createRouter, createMemoryHistory } from 'vue-router';

const Home = { template: '<h1>Home</h1>' };
const Product = { props: ['id'], template: '<h1>Product {{ id }}</h1>' };
const Account = { template: '<h1>Account</h1>' };
const Login = { template: '<h1>Login</h1>' };

const routes = [
  { path: '/', name: 'home', component: Home }
];

let currentUser = null;

function authGuard(to, user) {
  return true;
}

const router = createRouter({ history: createMemoryHistory(), routes });
router.beforeEach(to => authGuard(to, currentUser));

createApp({ template: '<nav><RouterLink to="/">Home</RouterLink></nav><RouterView />' }).use(router).mount('#app');`,
      solution: `import { createApp } from 'vue';
import { createRouter, createMemoryHistory } from 'vue-router';

const Home = { template: '<h1>Home</h1>' };
const Product = { props: ['id'], template: '<h1>Product {{ id }}</h1>' };
const Account = { template: '<h1>Account</h1>' };
const Login = { template: '<h1>Login</h1>' };

const routes = [
  { path: '/', name: 'home', component: Home },
  { path: '/products/:id', name: 'product', component: Product, props: true },
  { path: '/account', name: 'account', component: Account, meta: { requiresAuth: true } },
  { path: '/login', name: 'login', component: Login }
];

let currentUser = null;

function authGuard(to, user) {
  if (to.meta.requiresAuth && !user) return { name: 'login', query: { next: to.fullPath } };
  return true;
}

const router = createRouter({ history: createMemoryHistory(), routes });
router.beforeEach(to => authGuard(to, currentUser));

createApp({ template: '<nav><RouterLink to="/">Home</RouterLink></nav><RouterView />' }).use(router).mount('#app');`,
      tests: `
        test('product route with param', () => { const r = router.resolve('/products/42'); assertEqual([r.name, r.params.id], ['product', '42']); });
        test('named route builds a URL', () => assertEqual(router.resolve({ name: 'product', params: { id: 7 } }).fullPath, '/products/7'));
        test('account is protected', () => { const to = router.resolve('/account'); assertEqual(authGuard(to, null), { name: 'login', query: { next: '/account' } }); });
        test('logged-in user passes', () => assertEqual(authGuard(router.resolve('/account'), { name: 'Ana' }), true));
        test('public pages pass', () => assertEqual(authGuard(router.resolve('/products/1'), null), true));
      `,
      hint: 'Add three route records; in authGuard check to.meta.requiresAuth && !user.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'vrt-404', title: 'Refresh gives 404',
      instructions: '<p>The deployed Vue app works when you click around, but refreshing on <code>/account/orders</code> shows the hosting provider\'s 404 page. It uses <code>createWebHistory()</code>. Fix?</p>',
      options: [
        { text: 'Configure the server/host to return index.html for unknown paths (SPA fallback)', why: 'The browser asks the server for /account/orders; only index.html knows how to route it.' },
        { text: 'Add a catch-all route in Vue Router', why: 'The request never reaches the app; the server answered 404 first.' },
        { text: 'Use RouterLink everywhere', why: 'Links already work; the problem is a fresh request.' },
        { text: 'Disable lazy loading', why: 'Unrelated to the 404.' }
      ],
      answer: 0,
      hint: 'Who answers the very first request after a refresh?'
    }
  ],
  quiz: [
    { q: 'Where does a matched nested child route render?', options: ['In the parent component\'s own <RouterView />', 'Replacing the whole app', 'In a new window'], answer: 0, explain: 'One RouterView per level.' },
    { q: 'A beforeEach guard returning { name: "login" } will:', options: ['Redirect to the login route', 'Cancel all navigation forever', 'Throw'], answer: 0, explain: 'Return false to cancel.' },
    { q: 'component: () => import("./Admin.vue") gives you:', options: ['A lazily loaded, separate chunk', 'A server component', 'Nothing different'], answer: 0, explain: 'Code splitting.' },
    { q: 'Do router guards secure your data?', options: ['No, the API must check too', 'Yes, completely', 'Only in production'], answer: 0, explain: 'Client code can be bypassed.' },
    { q: 'Navigating from /products/1 to /products/2 reuses the component. To reload data:', options: ['Watch the id param (or key the view)', 'Nothing happens automatically, so reload the page', 'Use v-show'], answer: 0, explain: 'Same component instance.' }
  ],
  project: {
    id: 'vrt-project', title: 'Route map for a learning platform',
    kind: 'decision',
    instructions: '<p>Design the routes for a course platform: home, course catalogue with filters in the URL, course page by slug, lesson page inside a course with a sidebar, account area (profile, billing) for logged-in users, an admin area for admins only, and a 404.</p>',
    prompts: [{ label: 'Route table.', rows: 8 }, { label: 'Guards and lazy loading.', rows: 3 }],
    checklist: ['Filters in query params (?level=beginner).', 'Course layout with nested lesson route.', 'meta.requiresAuth and meta.role for admin.', 'Lazy-loaded account and admin.', 'Catch-all 404 last.'],
    model: '<pre>/                          Home\n/courses                   Catalogue  (?level=&amp;topic=)\n/courses/:slug             CourseLayout (sidebar)\n   ""                      CourseOverview\n   lessons/:lessonId       LessonPage\n/account                   AccountLayout  meta.requiresAuth   (lazy)\n   profile | billing\n/admin                     AdminLayout   meta.role=admin     (lazy)\n/login\n/:pathMatch(.*)*           NotFound</pre><p>One <code>beforeEach</code>: redirect to login with <code>next</code> when <code>requiresAuth</code> and no user; return <code>{ name: \'home\' }</code> when <code>meta.role</code> does not match. The API enforces the same rules.</p>',
    hint: 'Layouts as parents, pages as children, rules in meta.'
  }
});

window.LESSONS.push({
  id: 'vue-pinia',
  title: 'Pinia: state management for Vue',
  summary: 'When component state is not enough, defining Pinia stores with state, getters and actions, using them in components, keeping reactivity with storeToRefs, and DevTools time travel.',
  sections: [
    { heading: 'The problem', html: `<p>The cart badge in the header, the cart drawer, the checkout page and the product page "already in cart" label all need the same cart. Passing it through props and events across unrelated branches of the tree, or provide/inject with hand-written update functions, gets messy fast.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>store</b> is a global, reactive container defined with <code>defineStore('cart', ...)</code> and used in any component with <code>const cart = useCartStore()</code>.</li><li><b>State</b>: the data (<code>items</code>). <b>Getters</b>: computed values (<code>count</code>, <code>total</code>). <b>Actions</b>: methods that change state, sync or async (<code>add</code>, <code>checkout</code>).</li><li>Two styles: options stores (<code>state</code>, <code>getters</code>, <code>actions</code>) and setup stores (a function using <code>ref</code>, <code>computed</code> and functions, like a composable).</li><li>Destructure with <code>storeToRefs(store)</code> to keep state and getters reactive; actions can be destructured directly.</li><li>Pinia DevTools shows every store, every action call and lets you inspect state over time.</li></ul><p>The widget runs a real Pinia store and records each action like the DevTools timeline.</p>` },
    { heading: 'Under the hood', html: `<p>A setup store is literally a composable run once inside an effect scope owned by the Pinia instance, so its refs live as long as the app. The store object is a <code>reactive()</code> wrapper around those refs (so <code>store.items</code> needs no <code>.value</code>). Pinia wraps each action to notify <code>$onAction</code> subscribers (DevTools, plugins, logging) before and after it runs, and <code>$subscribe</code> reports state mutations. Plugins add features such as persistence to localStorage.</p>` },
    { heading: 'Worked example', html: `<pre><code>// stores/cart.js (setup store)
export const useCartStore = defineStore('cart', () =&gt; {
  const items = ref([]);
  const count = computed(() =&gt; items.value.reduce((n, i) =&gt; n + i.qty, 0));
  const total = computed(() =&gt; items.value.reduce((s, i) =&gt; s + i.qty * i.price, 0));
  function add(p) {
    const found = items.value.find(i =&gt; i.id === p.id);
    found ? found.qty++ : items.value.push({ ...p, qty: 1 });
  }
  async function checkout() {
    await api.post('/orders', items.value);
    items.value = [];
  }
  return { items, count, total, add, checkout };
});

// any component
const cart = useCartStore();
const { count, total } = storeToRefs(cart);   // reactive
const { add } = cart;                          // actions are fine
</code></pre>` },
    { heading: 'In real tools', html: `<p>Pinia replaced Vuex as the official store (Vuex is in maintenance). <code>pinia-plugin-persistedstate</code> saves stores to storage. Nuxt has a Pinia module with server-side rendering support. For server data (lists from an API with caching and refetching), many Vue apps use TanStack Query for Vue or Nuxt's <code>useFetch</code> and keep Pinia for client state like the cart, UI preferences and the session.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><code>const { count } = useCartStore()</code> without <code>storeToRefs</code>: count stops updating.</li><li>Putting everything in stores, including state that belongs to one component.</li><li>Caching server data by hand in stores (stale data, no refetch) where a query library fits better.</li><li>Calling <code>useXStore()</code> at module top level before Pinia is installed.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One store per domain (cart, auth, preferences).</li><li>Change state through actions so DevTools and plugins see intent.</li><li>Use <code>storeToRefs</code> when destructuring.</li><li>Keep server state in a query library; keep client state in Pinia.</li></ol>` }
  ],
  recap: [
    'Stores hold shared state, getters and actions.',
    'Options or setup syntax; setup stores look like composables.',
    'storeToRefs keeps destructured state reactive.',
    'Actions are observable by DevTools and plugins.',
    'Use stores for client state; a query library for server data.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'vp-store', title: 'A cart store with the real Pinia',
      instructions: VUE_NOTE + '<p>Write <code>useCartStore</code> as a setup store with: <code>items</code> (ref, empty), getters <code>count</code> (total qty) and <code>total</code> (sum of price × qty), actions <code>add(product)</code> (new item with qty 1 or qty + 1), <code>remove(id)</code> and <code>clear()</code>. The checks create a fresh Pinia and use the store directly.</p>',
      html: '<div id="app"></div>',
      starter: `import { createApp, ref, computed } from 'vue';
import { createPinia, defineStore, setActivePinia } from 'pinia';

const useCartStore = defineStore('cart', () => {
  return {};
});

const pinia = createPinia();
createApp({
  setup() { return { cart: useCartStore() }; },
  template: '<p>{{ cart.count }} items, €{{ cart.total }}</p>'
}).use(pinia).mount('#app');`,
      solution: `import { createApp, ref, computed } from 'vue';
import { createPinia, defineStore, setActivePinia } from 'pinia';

const useCartStore = defineStore('cart', () => {
  const items = ref([]);
  const count = computed(() => items.value.reduce((n, i) => n + i.qty, 0));
  const total = computed(() => items.value.reduce((s, i) => s + i.qty * i.price, 0));
  function add(p) {
    const found = items.value.find(i => i.id === p.id);
    if (found) found.qty++;
    else items.value.push({ ...p, qty: 1 });
  }
  function remove(id) { items.value = items.value.filter(i => i.id !== id); }
  function clear() { items.value = []; }
  return { items, count, total, add, remove, clear };
});

const pinia = createPinia();
createApp({
  setup() { return { cart: useCartStore() }; },
  template: '<p>{{ cart.count }} items, €{{ cart.total }}</p>'
}).use(pinia).mount('#app');`,
      tests: `
        Pinia.setActivePinia(Pinia.createPinia());
        const cart = useCartStore();
        test('add and merge', () => { cart.add({ id: 'mug', price: 12 }); cart.add({ id: 'lamp', price: 40 }); cart.add({ id: 'mug', price: 12 }); assertEqual(cart.count, 3); assertEqual(cart.total, 64); });
        test('remove', () => { cart.remove('lamp'); assertEqual(cart.items.map(i => i.id), ['mug']); assertEqual(cart.total, 24); });
        test('clear', () => { cart.clear(); assertEqual([cart.count, cart.total], [0, 0]); });
        test('shared between callers', () => { cart.add({ id: 'pen', price: 3 }); assertEqual(useCartStore().count, 1); });
      `,
      hint: 'Inside defineStore(\'cart\', () => { ... }) use ref, computed and functions, and return them all.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'vp-where', title: 'Where should this state live?',
      instructions: '<p>For a Vue shop, where should each piece of state live?</p>',
      buckets: ['Component ref', 'Pinia store', 'Query library / useFetch cache'],
      items: [
        { text: 'Whether the size guide modal on one product page is open', bucket: 'Component ref', why: 'Only that component cares.' },
        { text: 'The shopping cart', bucket: 'Pinia store', why: 'Client state shared across the app.' },
        { text: 'The logged-in user and their preferences', bucket: 'Pinia store', why: 'Global session state.' },
        { text: 'The product list from /api/products', bucket: 'Query library / useFetch cache', why: 'Server state: caching and refetching.' },
        { text: 'Text typed in a search box before submit', bucket: 'Component ref', why: 'Local input state.' },
        { text: 'Reviews for the product being viewed', bucket: 'Query library / useFetch cache', why: 'Fetched data tied to a URL.' }
      ],
      hint: 'Local, shared client state, or server data?'
    }
  ],
  quiz: [
    { q: 'Pinia getters are like:', options: ['computed properties', 'actions', 'watchers'], answer: 0, explain: 'Cached derived values.' },
    { q: 'Why use storeToRefs?', options: ['Destructured state and getters stay reactive', 'To make actions async', 'To persist the store'], answer: 0, explain: 'Plain destructuring copies values.' },
    { q: 'Pinia replaced which library as Vue\'s official store?', options: ['Vuex', 'Redux', 'MobX'], answer: 0, explain: 'Simpler, typed, modular.' },
    { q: 'Can Pinia actions be async?', options: ['Yes', 'No', 'Only in Nuxt'], answer: 0, explain: 'await inside actions.' },
    { q: 'A setup store is written like:', options: ['A composable returning refs, computed and functions', 'A class', 'A JSON file'], answer: 0, explain: 'defineStore(id, () => {...}).' }
  ],
  project: {
    id: 'vp-project', title: 'Plan the stores for a booking app',
    kind: 'decision',
    instructions: '<p>A Vue app books fitness classes: users log in, browse the weekly class schedule (from an API), filter by type, book or cancel a class (optimistically), see "my bookings", and get a toast on success or error. Plan the state.</p>',
    prompts: [{ label: 'Stores, server-state queries and local state.', rows: 6 }],
    checklist: ['auth store (user, login, logout).', 'Schedule and bookings as server state with caching.', 'Optimistic booking with rollback on error.', 'Filter as a URL query or local ref.', 'Toast store or composable.'],
    model: '<p><code>useAuthStore</code>: user, token, login/logout. Server state with TanStack Query for Vue: <code>useQuery([\'schedule\', week])</code>, <code>useQuery([\'myBookings\'])</code>, and <code>useMutation(book)</code> with <code>onMutate</code> (optimistically mark booked), <code>onError</code> (roll back + toast) and <code>onSettled</code> (invalidate both queries). Filter: route query <code>?type=yoga</code> via <code>useRoute</code>. <code>useToastStore</code> (Pinia) with <code>show(message, kind)</code> used by any component.</p>',
    hint: 'Pinia for session and UI-wide state; a query library for API data.'
  }
});

window.LESSONS.push({
  id: 'vue-advanced',
  title: 'Vue: transitions, Teleport, async components, custom directives and plugins',
  summary: 'The built-in tools for animation, rendering modals elsewhere in the DOM, loading components on demand, reusable low-level DOM behaviour, and packaging features as plugins.',
  sections: [
    { heading: 'The problem', html: `<p>A Vue app needs a fade on its toast messages, a modal that escapes a parent with <code>overflow: hidden</code>, a heavy chart editor loaded only when opened, a "click outside to close" behaviour on several dropdowns, and a company-wide formatter available in every template. Vue has a built-in answer for each.</p>` },
    { heading: 'How it works', html: `<ul><li><code>&lt;Transition name="fade"&gt;</code> wraps one element that enters/leaves (via <code>v-if</code>/<code>v-show</code>) and adds classes <code>fade-enter-from</code>, <code>fade-enter-active</code>, <code>fade-leave-to</code>...; <code>&lt;TransitionGroup&gt;</code> animates lists.</li><li><code>&lt;Teleport to="body"&gt;</code> renders its content somewhere else in the DOM while staying in the component tree (props, events, provide/inject all work).</li><li><code>defineAsyncComponent(() =&gt; import('./Editor.vue'))</code> loads a component when first rendered; <code>&lt;Suspense&gt;</code> can show a fallback.</li><li><b>Custom directives</b> (<code>v-click-outside</code>, <code>v-focus</code>) hook into an element's lifecycle: <code>mounted(el, binding)</code>, <code>updated</code>, <code>unmounted</code>.</li><li><b>Plugins</b> (<code>app.use(plugin)</code>) install global components, directives, <code>provide</code>s and <code>app.config.globalProperties</code>.</li><li><code>&lt;KeepAlive&gt;</code> caches component instances when switching (tabs).</li></ul><p>Try the transition and the teleported modal in the widget, running real Vue.</p>` },
    { heading: 'Under the hood', html: `<p><code>Transition</code> is a component that, when its child is inserted or removed, adds the enter/leave classes on successive animation frames and waits for <code>transitionend</code>/<code>animationend</code> before removing the element. <code>Teleport</code> mounts its children into the target container but keeps them as children of the Teleport in the virtual tree. A directive object is just a set of hooks the renderer calls for that element; <code>binding.value</code> is the expression's value. A plugin is an object with <code>install(app, options)</code> (or a function) that the app calls once.</p>` },
    { heading: 'Worked example', html: `<pre><code>&lt;Transition name="fade"&gt;&lt;p v-if="saved" class="toast"&gt;Saved!&lt;/p&gt;&lt;/Transition&gt;
&lt;style&gt;.fade-enter-active, .fade-leave-active { transition: opacity .3s }
.fade-enter-from, .fade-leave-to { opacity: 0 }&lt;/style&gt;

&lt;Teleport to="body"&gt;
  &lt;div v-if="open" class="modal" role="dialog"&gt;...&lt;/div&gt;
&lt;/Teleport&gt;

// directives/clickOutside.js
export const vClickOutside = {
  mounted(el, binding) {
    el._out = e =&gt; { if (!el.contains(e.target)) binding.value(e); };
    document.addEventListener('click', el._out);
  },
  unmounted(el) { document.removeEventListener('click', el._out); }
};

// plugins/money.js
export default { install(app, { currency }) {
  const fmt = new Intl.NumberFormat('en', { style: 'currency', currency });
  app.config.globalProperties.$money = n =&gt; fmt.format(n);
  app.provide('money', fmt);
} };
app.use(moneyPlugin, { currency: 'EUR' });</code></pre>` },
    { heading: 'In real tools', html: `<p>VueUse provides <code>onClickOutside</code> and many directive-style helpers as composables. Component libraries ship as plugins (<code>app.use(Vuetify)</code>, <code>app.use(PrimeVue)</code>). Animation libraries such as GSAP and Motion for Vue integrate with <code>Transition</code> JavaScript hooks. Vue Router and Pinia are themselves plugins.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Transition wrapping more than one root element, or an element without <code>v-if</code>/<code>v-show</code>.</li><li>Directives that add listeners without removing them in <code>unmounted</code>.</li><li>Writing a directive for what a component or composable does better.</li><li>Overusing <code>globalProperties</code> (invisible dependencies, weak typing); prefer provide/inject or imports.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use Teleport for modals, toasts and tooltips.</li><li>Lazy-load heavy, rarely used components.</li><li>Keep directives for low-level DOM behaviour; always clean up.</li><li>Package cross-cutting features as plugins with options.</li></ol>` }
  ],
  recap: [
    'Transition adds enter/leave classes around v-if/v-show changes.',
    'Teleport renders content elsewhere in the DOM, same component tree.',
    'defineAsyncComponent loads components on demand.',
    'Custom directives hook into element lifecycles.',
    'Plugins install global features with app.use().'
  ],
  exercises: [
    {
      kind: 'dom', id: 'va-directive', title: 'A custom directive and a plugin',
      instructions: VUE_NOTE + '<p>1) Write a directive <code>vHighlight</code>: on <code>mounted</code> and <code>updated</code> it sets <code>el.style.backgroundColor</code> to <code>binding.value</code> (default <code>\'gold\'</code> when no value). 2) Write a plugin <code>moneyPlugin</code> whose <code>install(app, options)</code> adds <code>app.config.globalProperties.$money</code> formatting a number like <code>€12.00</code> (use <code>Intl.NumberFormat(\'en\', { style: \'currency\', currency: options.currency })</code>). <code>Price</code> uses both.</p>',
      html: '<div id="app"></div>',
      starter: `import { createApp } from 'vue';

const vHighlight = {};

const moneyPlugin = {
  install(app, options) {
  }
};

const Price = {
  props: ['amount', 'color'],
  directives: { highlight: vHighlight },
  template: \`<span class="price" v-highlight="color">{{ amount }}</span>\`
};

const app = createApp({ components: { Price }, template: '<Price :amount="12" color="pink" />' });
app.use(moneyPlugin, { currency: 'EUR' });
app.mount('#app');`,
      solution: `import { createApp } from 'vue';

const vHighlight = {
  mounted(el, binding) { el.style.backgroundColor = binding.value || 'gold'; },
  updated(el, binding) { el.style.backgroundColor = binding.value || 'gold'; }
};

const moneyPlugin = {
  install(app, options) {
    const fmt = new Intl.NumberFormat('en', { style: 'currency', currency: options.currency });
    app.config.globalProperties.$money = n => fmt.format(n);
  }
};

const Price = {
  props: ['amount', 'color'],
  directives: { highlight: vHighlight },
  template: \`<span class="price" v-highlight="color">{{ $money(amount) }}</span>\`
};

const app = createApp({ components: { Price }, template: '<Price :amount="12" color="pink" />' });
app.use(moneyPlugin, { currency: 'EUR' });
app.mount('#app');`,
      tests: `
        const r = (props) => render(Price, props, [[moneyPlugin, { currency: 'EUR' }]]);
        test('directive colour', () => assertEqual(r({ amount: 12, color: 'pink' }).el.querySelector('.price').style.backgroundColor, 'pink'));
        test('directive default', () => assertEqual(r({ amount: 12 }).el.querySelector('.price').style.backgroundColor, 'gold'));
        test('plugin formats', () => assertEqual(r({ amount: 12 }).el.querySelector('.price').textContent, '€12.00'));
      `,
      hint: 'Directive: { mounted(el, binding) {...}, updated(...) {...} }. Plugin: app.config.globalProperties.$money = n => fmt.format(n). Use {{ $money(amount) }}.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'va-which', title: 'Which built-in?',
      instructions: '<p>Pick the Vue feature for each need.</p>',
      buckets: ['Transition', 'Teleport', 'defineAsyncComponent', 'KeepAlive'],
      items: [
        { text: 'A confirm dialog clipped by a card with overflow: hidden', bucket: 'Teleport', why: 'Render it into body.' },
        { text: 'Fade a "Saved" message in and out', bucket: 'Transition', why: 'Enter/leave classes.' },
        { text: 'A 400 KB rich-text editor used by 5% of users', bucket: 'defineAsyncComponent', why: 'Load on demand.' },
        { text: 'Tabs that should keep their scroll position and form input when switching', bucket: 'KeepAlive', why: 'Caches instances.' }
      ],
      hint: 'Animate, relocate, lazy-load, or cache.'
    }
  ],
  quiz: [
    { q: 'Transition applies classes to an element that:', options: ['Enters or leaves via v-if/v-show', 'Changes text', 'Is scrolled'], answer: 0, explain: 'One root child.' },
    { q: 'Content inside <Teleport to="body">:', options: ['Renders in body but stays in the component tree', 'Loses access to props', 'Becomes a new app'], answer: 0, explain: 'Context and events still work.' },
    { q: 'A plugin is installed with:', options: ['app.use(plugin, options)', 'import only', 'v-plugin'], answer: 0, explain: 'install(app, options).' },
    { q: 'Where should a directive remove its event listeners?', options: ['unmounted', 'mounted', 'created'], answer: 0, explain: 'Avoid leaks.' },
    { q: 'KeepAlive is useful for:', options: ['Preserving component state when switching views', 'Animations', 'Routing'], answer: 0, explain: 'Cached instances.' }
  ],
  project: {
    id: 'va-project', title: 'A notifications system for a Vue app',
    kind: 'decision',
    instructions: '<p>Design app-wide toasts: any component can call <code>notify(message, type)</code>; toasts stack in the top-right corner above everything, animate in and out, disappear after 4 s unless hovered, and are announced to screen readers.</p>',
    prompts: [{ label: 'Pieces (plugin, store/composable, components).', rows: 5 }, { label: 'Accessibility and cleanup.', rows: 3 }],
    checklist: ['A plugin or composable exposing notify().', 'A ToastHost rendered once, using Teleport to body.', 'TransitionGroup for stacking animations.', 'Timers cleared on hover/unmount.', 'aria-live region.'],
    model: '<p><code>toastPlugin</code> installs a reactive list and <code>provide(\'notify\', notify)</code> (plus a <code>useNotify()</code> composable). <code>&lt;ToastHost&gt;</code> in App: <code>&lt;Teleport to="body"&gt;&lt;div class="toasts" aria-live="polite"&gt;&lt;TransitionGroup name="toast"&gt;&lt;Toast v-for="t in list" :key="t.id" ... /&gt;</code>. Each Toast starts a 4 s timer on mount, pauses on <code>mouseenter</code>, clears it on unmount. Errors use <code>role="alert"</code>.</p>',
    hint: 'Plugin for the API, Teleport for placement, TransitionGroup for motion.'
  }
});

window.LESSONS.push({
  id: 'vue-tooling',
  title: 'Vue tooling and testing: Vite, Vue DevTools, Vitest and Vue Test Utils',
  summary: 'Creating a Vue project, the files it generates, Vue DevTools, unit and component tests with Vitest and Vue Test Utils, and what to test.',
  sections: [
    { heading: 'The problem', html: `<p>You join a Vue team. The repository has <code>vite.config.ts</code>, <code>env.d.ts</code>, <code>tsconfig.app.json</code>, a <code>__tests__</code> folder and an <code>e2e</code> folder. You need to run it, inspect components while it runs, and write tests that catch regressions without being brittle.</p>` },
    { heading: 'How it works', html: `<ul><li><code>npm create vue@latest</code> asks which features to add (TypeScript, JSX, Router, Pinia, Vitest, Playwright, ESLint, Prettier) and generates a Vite project.</li><li><code>npm run dev</code> starts Vite with hot module replacement that keeps component state; <code>npm run build</code> type-checks (<code>vue-tsc</code>) and bundles.</li><li><b>Vue DevTools</b> (browser extension or the Vite plugin) shows the component tree, props, state, Pinia stores, router and a performance timeline.</li><li><b>Vitest</b> runs unit tests; <b>Vue Test Utils</b> <code>mount()</code>s a component in a simulated DOM (happy-dom or jsdom) and gives a wrapper: <code>wrapper.find('button').trigger('click')</code>, <code>wrapper.text()</code>, <code>wrapper.emitted()</code>.</li><li>Await <code>trigger</code> and <code>setValue</code>: Vue updates the DOM on the next tick.</li></ul><p>Run through a project's life in the simulated terminal.</p>` },
    { heading: 'Under the hood', html: `<p><code>@vitejs/plugin-vue</code> compiles each <code>.vue</code> file into JavaScript (script, compiled template render function, scoped CSS). Vitest reuses the same Vite config and plugins, so tests import <code>.vue</code> files exactly like the app. <code>mount</code> creates a real Vue app in a fake DOM; <code>trigger</code> dispatches a DOM event and returns <code>nextTick()</code>, which resolves after Vue flushes its update queue. <code>vue-tsc</code> type-checks templates by generating virtual TypeScript for them (the same engine as the editor extension).</p>` },
    { heading: 'Worked example', html: `<pre><code>// StarRating.spec.ts
import { mount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import StarRating from '../StarRating.vue';

describe('StarRating', () =&gt; {
  it('shows filled stars for the value', () =&gt; {
    const w = mount(StarRating, { props: { modelValue: 3 } });
    expect(w.text()).toContain('★★★☆☆');
  });
  it('emits the clicked value', async () =&gt; {
    const w = mount(StarRating, { props: { modelValue: 0 } });
    await w.findAll('button')[3].trigger('click');
    expect(w.emitted('update:modelValue')).toEqual([[4]]);
  });
});</code></pre>` },
    { heading: 'In real tools', html: `<p>Vitest's browser mode and Playwright component testing run component tests in a real browser. <code>@testing-library/vue</code> offers the same user-centred queries as React Testing Library (Chapter 7). Pinia provides <code>createTestingPinia</code> to stub stores. Playwright or Cypress cover end-to-end flows. Vue DevTools also exists as a standalone app for debugging Nuxt and mobile webviews.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Not awaiting <code>trigger</code>/<code>setValue</code>, then asserting on the old DOM.</li><li>Testing implementation details (internal refs, private methods) instead of rendered output and emitted events.</li><li>Shallow-mounting everything so tests pass while the real composition is broken.</li><li>Skipping <code>vue-tsc</code> in CI, so template type errors reach production.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Test what users see and what components emit.</li><li>Use Testing Library queries by role and text.</li><li>Stub network calls (MSW) rather than components.</li><li>Run <code>vue-tsc --noEmit</code>, lint and tests in CI.</li></ol>` }
  ],
  recap: [
    'npm create vue@latest scaffolds a Vite project with chosen features.',
    'Vue DevTools inspects components, stores and routes.',
    'Vitest + Vue Test Utils mount components in a fake DOM.',
    'Await trigger/setValue: DOM updates happen on the next tick.',
    'Test rendered output and emitted events, not internals.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'vtool-test', title: 'Write a test that catches the bug',
      instructions: VUE_NOTE + '<p>Two versions of a <code>Counter</code> component exist: <code>GoodCounter</code> and <code>BuggyCounter</code> (it adds 2 per click). Write <code>checkCounter(Component)</code> that mounts the component with the provided <code>render()</code> helper, clicks its button once, and returns <code>true</code> only if <code>vm.count</code> is 1 and the button text is <code>Count: 0</code> before clicking. The checks run your test against both versions: a good test passes the good one and fails the buggy one.</p>',
      html: '<div id="app"></div>',
      starter: `import { createApp, ref } from 'vue';

const GoodCounter = {
  setup() { const count = ref(0); return { count, inc: () => count.value++ }; },
  template: '<button @click="inc">Count: {{ count }}</button>'
};
const BuggyCounter = {
  setup() { const count = ref(0); return { count, inc: () => (count.value += 2) }; },
  template: '<button @click="inc">Count: {{ count }}</button>'
};

function checkCounter(Component) {
  // const { el, vm } = render(Component);
  return true;
}

console.log('good:', checkCounter(GoodCounter), 'buggy:', checkCounter(BuggyCounter));
createApp(GoodCounter).mount('#app');`,
      solution: `import { createApp, ref } from 'vue';

const GoodCounter = {
  setup() { const count = ref(0); return { count, inc: () => count.value++ }; },
  template: '<button @click="inc">Count: {{ count }}</button>'
};
const BuggyCounter = {
  setup() { const count = ref(0); return { count, inc: () => (count.value += 2) }; },
  template: '<button @click="inc">Count: {{ count }}</button>'
};

function checkCounter(Component) {
  const { el, vm } = render(Component);
  const button = el.querySelector('button');
  if (!button || button.textContent !== 'Count: 0') return false;
  button.click();
  return vm.count === 1;
}

console.log('good:', checkCounter(GoodCounter), 'buggy:', checkCounter(BuggyCounter));
createApp(GoodCounter).mount('#app');`,
      tests: `
        test('good counter passes your test', () => assertEqual(checkCounter(GoodCounter), true));
        test('buggy counter fails your test', () => assertEqual(checkCounter(BuggyCounter), false));
        test('a counter with the wrong label fails too', () => assertEqual(checkCounter({ setup() { const count = ref(0); return { count, inc: () => count.value++ }; }, template: '<button @click="inc">{{ count }} clicks</button>' }), false));
      `,
      hint: 'Check the label first, click once, then compare vm.count with 1.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'vtool-which', title: 'Which tool answers the question?',
      instructions: '<p>Match each question to the tool.</p>',
      buckets: ['Vue DevTools', 'Vitest + Vue Test Utils', 'Playwright', 'vue-tsc'],
      items: [
        { text: 'Why does this component show the wrong prop right now?', bucket: 'Vue DevTools', why: 'Inspect live props and state.' },
        { text: 'Does StarRating emit 4 when the fourth star is clicked?', bucket: 'Vitest + Vue Test Utils', why: 'Component test.' },
        { text: 'Can a user log in and book a class end to end?', bucket: 'Playwright', why: 'E2E in a real browser.' },
        { text: 'Does the template pass a string where the prop expects a number?', bucket: 'vue-tsc', why: 'Template type-checking.' },
        { text: 'Which Pinia action changed the cart before the bug appeared?', bucket: 'Vue DevTools', why: 'Pinia timeline.' }
      ],
      hint: 'Live inspection, component logic, full flows, or types.'
    }
  ],
  quiz: [
    { q: 'Why await wrapper.find("button").trigger("click")?', options: ['The DOM updates on the next tick', 'Clicks are network calls', 'It is optional style'], answer: 0, explain: 'trigger returns nextTick().' },
    { q: 'Which command scaffolds a Vue project?', options: ['npm create vue@latest', 'ng new', 'npx create-react-app'], answer: 0, explain: 'Choose Router, Pinia, Vitest...' },
    { q: 'vue-tsc is used to:', options: ['Type-check .vue files including templates', 'Bundle', 'Format'], answer: 0, explain: 'Run in CI.' },
    { q: 'wrapper.emitted("update:modelValue") returns:', options: ['The list of argument arrays for that event', 'A boolean', 'The DOM'], answer: 0, explain: 'e.g. [[4]].' },
    { q: 'Vitest can import .vue files because:', options: ['It reuses the Vite config and Vue plugin', 'It parses HTML', 'Node supports .vue'], answer: 0, explain: 'Same pipeline as the app.' }
  ],
  project: {
    id: 'vtool-project', title: 'A test plan for a Vue checkout',
    kind: 'decision',
    instructions: '<p>Write a test plan for a Vue checkout: an address form with validation, a shipping method picker, a Pinia cart store, a price summary component, and a payment step calling an API.</p>',
    prompts: [{ label: 'Unit / component tests.', rows: 5 }, { label: 'End-to-end tests and CI.', rows: 3 }],
    checklist: ['Store tests for cart actions and getters.', 'Component tests for validation messages and emitted events.', 'MSW for the payment API in component tests.', 'One or two Playwright flows for the happy path and a payment failure.', 'CI runs vue-tsc, lint, unit and e2e.'],
    model: '<p>Unit: cart store (add, remove, totals, coupon) with <code>setActivePinia(createPinia())</code>. Component: AddressForm shows errors for empty postcode and emits <code>submit</code> with clean data; ShippingPicker emits the chosen method; PriceSummary renders totals for a stubbed store (<code>createTestingPinia</code>). Payment step with MSW returning success, decline and timeout. E2E (Playwright): guest checkout happy path; declined card shows a retry message. CI: <code>vue-tsc --noEmit</code>, ESLint, Vitest with coverage, Playwright on preview builds.</p>',
    hint: 'Stores and components in Vitest; a few full flows in Playwright.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'In Vue, what is the difference between v-if and v-show?', options: ['v-if adds/removes the element; v-show toggles display', 'They are identical', 'v-show is for lists'], answer: 0, explain: 'Cost of toggling vs initial render.' },
  { q: 'Why does destructuring a reactive object break updates?', options: ['It copies values out of the proxy', 'Vue forbids it', 'Proxies are slow'], answer: 0, explain: 'Use toRefs.' },
  { q: 'v-model on a component uses:', options: ['modelValue prop + update:modelValue event', 'value + input', 'a store'], answer: 0, explain: 'Or defineModel.' },
  { q: 'Vue Router guards should be backed by:', options: ['Server-side authorisation', 'Nothing else', 'CSS'], answer: 0, explain: 'Client checks can be bypassed.' },
  { q: 'Destructuring a Pinia store keeps reactivity with:', options: ['storeToRefs', 'toRaw', 'markRaw'], answer: 0, explain: 'Actions can be destructured directly.' }
);

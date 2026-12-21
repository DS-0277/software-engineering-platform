// Frameworks, Libraries & Tools · Chapter 12 · Svelte, Solid, Web Components, Lit and Preact, and choosing a framework
window.LESSONS.push({
  id: 'svelte',
  title: 'Svelte: the framework that is a compiler',
  summary: 'Svelte 5 components, runes ($state, $derived, $effect, $props), template blocks, and why compiling components into direct DOM updates means small bundles and no virtual DOM.',
  sections: [
    { heading: 'The problem', html: `<p>React and Vue ship a runtime that diffs or tracks your UI in the browser. For a marketing widget embedded on someone else's page, or a dashboard on a cheap phone, every kilobyte and millisecond counts. Svelte asks: what if the framework did its work at build time and shipped only the exact DOM operations your component needs?</p>` },
    { heading: 'How it works', html: `<ul><li>A <code>.svelte</code> file has <code>&lt;script&gt;</code>, markup and <code>&lt;style&gt;</code> (scoped by default).</li><li><b>Runes</b> (Svelte 5) are compiler keywords: <code>let count = $state(0)</code> (reactive state, deep for objects and arrays), <code>let double = $derived(count * 2)</code>, <code>$effect(() =&gt; { ... })</code> for side effects, <code>let { title, onsave } = $props()</code>, <code>$bindable()</code> for two-way props.</li><li>Markup blocks: <code>{#if}</code>…<code>{:else}</code>…<code>{/if}</code>, <code>{#each items as item (item.id)}</code>, <code>{#await promise}</code>, <code>{@render children()}</code> (snippets replace slots).</li><li>Events are plain attributes: <code>onclick={() =&gt; count++}</code>; two-way inputs: <code>bind:value={name}</code>.</li><li><b>SvelteKit</b> is the official meta-framework (routing, SSR, data loading; Chapter 15).</li></ul><p>The widget shows a component next to (simplified) JavaScript the compiler produces, running live.</p>` },
    { heading: 'Under the hood', html: `<p>The Svelte compiler parses the component, finds which parts of the markup depend on which state, and generates JavaScript that creates the DOM once and then updates individual text nodes and attributes directly. In Svelte 5 the generated code uses a small signals runtime: <code>$state</code> becomes a signal, each dynamic text or attribute becomes a tiny effect ("template effect") that re-runs only when the signals it read change. There is no virtual DOM and no component re-render: the component function runs once. Styles are scoped by adding a hash class (<code>svelte-1x2y3z</code>) to elements and selectors.</p>` },
    { heading: 'Worked example', html: `<pre><code>&lt;!-- Counter.svelte --&gt;
&lt;script&gt;
  let { step = 1 } = $props();
  let count = $state(0);
  let double = $derived(count * 2);
  $effect(() =&gt; { document.title = \`Count: \${count}\`; });
&lt;/script&gt;

&lt;button onclick={() =&gt; (count += step)}&gt;Clicked {count} times&lt;/button&gt;
{#if count &gt;= 3}&lt;p class="many"&gt;Double is {double}&lt;/p&gt;{/if}

&lt;style&gt;
  button { border-radius: 8px; }   /* only this component's button */
&lt;/style&gt;

&lt;!-- TodoList.svelte --&gt;
{#each todos as todo (todo.id)}
  &lt;label&gt;&lt;input type="checkbox" bind:checked={todo.done}&gt; {todo.title}&lt;/label&gt;
{:else}
  &lt;p&gt;Nothing to do&lt;/p&gt;
{/each}</code></pre>` },
    { heading: 'In real tools', html: `<p>Create a project with <code>npx sv create</code> (SvelteKit) or the Vite template. The Svelte VS Code extension and <code>svelte-check</code> type-check components. The New York Times, Apple, Spotify and IKEA have used Svelte for interactive pieces. Svelte 4 used <code>let</code> plus <code>$:</code> labels for reactivity; you will still see it in older code.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Mixing Svelte 4 syntax (<code>export let</code>, <code>$:</code>, <code>on:click</code>) with Svelte 5 runes in one component.</li><li>Using <code>$effect</code> to derive values (use <code>$derived</code>).</li><li>Expecting runes to work in plain <code>.js</code> files (use <code>.svelte.js</code>).</li><li>Choosing Svelte for a team that relies on a big React-only component ecosystem.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use runes in new code.</li><li><code>$derived</code> for computed values, <code>$effect</code> only for side effects.</li><li>Key <code>{#each}</code> blocks.</li><li>Use SvelteKit for apps with routing and SSR.</li></ol>` }
  ],
  recap: [
    'Svelte compiles components to direct DOM updates; no virtual DOM.',
    '$state, $derived, $effect, $props are compiler runes.',
    'Components run once; fine-grained effects update the DOM.',
    'Styles are scoped by default.',
    'SvelteKit is its meta-framework.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'sv-compiled', title: 'Write what the Svelte compiler would write',
      instructions: '<p>No framework here: write the vanilla code Svelte generates for <code>&lt;button onclick={() =&gt; count++}&gt;Clicked {count} times&lt;/button&gt; {#if count &gt;= 3}&lt;p class="many"&gt;That is a lot!&lt;/p&gt;{/if}</code>. Write <code>mountCounter(target)</code> that creates the button <b>once</b>, keeps one <b>Text node</b> for the number, and on click updates only that text node\'s <code>data</code> (do not rebuild the button), and adds or removes the <code>p.many</code> element when crossing 3. Return <code>{ getCount }</code>.</p>',
      html: '<div id="app"></div>',
      starter: `function mountCounter(target) {
  let count = 0;
  target.innerHTML = '<button>Clicked 0 times</button>';
  target.querySelector('button').addEventListener('click', () => {
    count++;
    target.innerHTML = '<button>Clicked ' + count + ' times</button>';   // rebuilds everything!
  });
  return { getCount: () => count };
}

window.counter = mountCounter(document.getElementById('app'));`,
      solution: `function mountCounter(target) {
  let count = 0;
  const button = document.createElement('button');
  const num = document.createTextNode('0');
  button.append('Clicked ', num, ' times');
  let many = null;
  button.addEventListener('click', () => {
    count++;
    num.data = String(count);                  // the only text that changes
    if (count >= 3 && !many) {
      many = document.createElement('p');
      many.className = 'many';
      many.textContent = 'That is a lot!';
      button.after(many);
    } else if (count < 3 && many) {
      many.remove(); many = null;
    }
  });
  target.append(button);
  return { getCount: () => count };
}

window.counter = mountCounter(document.getElementById('app'));`,
      tests: `
        const b = doc.querySelector('#app button');
        test('starts at 0', () => assertEqual(b.textContent, 'Clicked 0 times'));
        test('same button element after clicks', () => { b.click(); assertEqual(doc.querySelector('#app button'), b, 'Do not rebuild the button.'); assertEqual(b.textContent, 'Clicked 1 times'); });
        test('a text node holds the number', () => assert([...b.childNodes].some(n => n.nodeType === 3 && n.data === '1'), 'Keep the number in its own Text node.'));
        test('the if block', () => { assert(!doc.querySelector('.many')); b.click(); b.click(); assert(doc.querySelector('.many'), 'Show p.many at 3.'); assertEqual(counter.getCount(), 3); });
      `,
      hint: 'button.append("Clicked ", numTextNode, " times"); on click set numTextNode.data and create/remove the <p> when crossing 3.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'sv-runes', title: 'Which rune?',
      instructions: '<p>Pick the Svelte 5 rune for each line.</p>',
      buckets: ['$state', '$derived', '$effect', '$props'],
      items: [
        { text: 'The list of todos the user edits', bucket: '$state', why: 'Reactive, deep state.' },
        { text: 'How many todos are done', bucket: '$derived', why: 'Computed from state.' },
        { text: 'Save todos to localStorage when they change', bucket: '$effect', why: 'A side effect.' },
        { text: 'The title passed in by the parent', bucket: '$props', why: 'Component inputs.' },
        { text: 'Whether the filter menu is open', bucket: '$state', why: 'Local UI state.' }
      ],
      hint: 'State, derived value, side effect, or input.'
    }
  ],
  quiz: [
    { q: 'Svelte has no virtual DOM because:', options: ['The compiler generates direct DOM updates', 'It uses canvas', 'It renders only on the server'], answer: 0, explain: 'Work moves to build time.' },
    { q: 'let total = $derived(price * qty) is:', options: ['A computed value that updates when price or qty change', 'A side effect', 'A prop'], answer: 0, explain: 'Like computed().' },
    { q: 'How does Svelte scope component styles?', options: ['A hash class added to elements and selectors', 'Shadow DOM', 'Inline styles'], answer: 0, explain: 'svelte-xxxx.' },
    { q: 'Svelte 5 event syntax is:', options: ['onclick={handler}', 'on:click (only)', '(click)="handler()"'], answer: 0, explain: 'on:click is Svelte 4.' },
    { q: 'The official Svelte meta-framework is:', options: ['SvelteKit', 'Next.js', 'Nuxt'], answer: 0, explain: 'Chapter 15.' }
  ],
  project: {
    id: 'sv-project', title: 'An embeddable widget',
    kind: 'decision',
    instructions: '<p>A weather company wants an embeddable "forecast card" that news sites paste into their pages: tiny, no conflicts with the host page\'s React or CSS, loads fast on phones. Argue which approach you would use (Svelte, Preact, a Web Component, plain JS) and how you would package it.</p>',
    prompts: [{ label: 'Choice and reasons.', rows: 4 }, { label: 'Packaging and isolation.', rows: 3 }],
    checklist: ['Bundle size considered.', 'Style isolation (Shadow DOM or scoped styles).', 'No global framework conflicts.', 'One script tag and a custom element for embedding.', 'Accessibility.'],
    model: '<p>Svelte compiled to a <b>custom element</b> (<code>&lt;svelte:options customElement="forecast-card" /&gt;</code>) or Lit: a ~10–20 KB script, one tag <code>&lt;forecast-card city="Oslo"&gt;</code>, Shadow DOM so host CSS cannot break it and its CSS cannot leak. No dependency on the host\'s React version. Publish as an ES module on a CDN with a version in the URL; lazy-load data; respect <code>prefers-reduced-motion</code>; use proper headings and labels.</p>',
    hint: 'Small output and isolation matter more than ecosystem here.'
  }
});

window.LESSONS.push({
  id: 'solid',
  title: 'Solid: JSX with fine-grained signals',
  summary: 'SolidJS looks like React but works differently: components run once, signals update exactly the DOM nodes that read them, and control flow uses <Show> and <For>.',
  sections: [
    { heading: 'The problem', html: `<p>Teams like React's JSX and function components but not re-running whole components and managing memo, useCallback and dependency arrays. Solid keeps the JSX and gives up re-renders: reactivity, not re-execution, keeps the UI current.</p>` },
    { heading: 'How it works', html: `<ul><li><code>const [count, setCount] = createSignal(0)</code>: <code>count()</code> is a getter function (call it), <code>setCount(5)</code> or <code>setCount(c =&gt; c + 1)</code>.</li><li><code>createMemo(() =&gt; count() * 2)</code> derives; <code>createEffect(() =&gt; ...)</code> runs side effects, tracking automatically (no dependency arrays).</li><li><b>Components run once.</b> A <code>console.log</code> in the component body prints once, not on every change.</li><li>In JSX, <code>{count()}</code> becomes a tiny effect bound to that text node.</li><li>Control flow: <code>&lt;Show when={user()} fallback={...}&gt;</code>, <code>&lt;For each={todos()}&gt;{t =&gt; ...}&lt;/For&gt;</code> (keyed by reference), <code>&lt;Switch&gt;/&lt;Match&gt;</code>.</li><li><code>createStore</code> for nested state; <code>createResource</code> for async data. <b>SolidStart</b> is the meta-framework.</li></ul><p>The workflow follows one click; the widget proves components run once.</p>` },
    { heading: 'Under the hood', html: `<p>Solid's JSX compiler (a Babel plugin) turns static markup into cloned HTML templates and wraps each dynamic expression in an effect: <code>insert(textNode, () =&gt; count())</code>. When <code>setCount</code> runs, only those effects re-run. Because the component function is never called again, plain variables set in its body are not reactive, and destructuring props breaks tracking (props are getters; use <code>props.name</code> or <code>splitProps</code>). This is the same signal graph as Vue refs, Angular signals and Svelte 5 runes, applied to JSX.</p>` },
    { heading: 'Worked example', html: `<pre><code>import { createSignal, createMemo, createEffect, For, Show } from 'solid-js';

function TodoApp() {
  console.log('TodoApp body runs once');
  const [todos, setTodos] = createSignal([]);
  const [text, setText] = createSignal('');
  const left = createMemo(() =&gt; todos().filter(t =&gt; !t.done).length);
  createEffect(() =&gt; localStorage.setItem('todos', JSON.stringify(todos())));

  const add = () =&gt; { setTodos([...todos(), { id: Date.now(), title: text(), done: false }]); setText(''); };
  return (
    &lt;&gt;
      &lt;input value={text()} onInput={e =&gt; setText(e.currentTarget.value)} /&gt;
      &lt;button onClick={add}&gt;Add&lt;/button&gt;
      &lt;Show when={todos().length} fallback={&lt;p&gt;Nothing yet&lt;/p&gt;}&gt;
        &lt;For each={todos()}&gt;{t =&gt; &lt;li&gt;{t.title}&lt;/li&gt;}&lt;/For&gt;
      &lt;/Show&gt;
      &lt;p&gt;{left()} left&lt;/p&gt;
    &lt;/&gt;
  );
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Solid consistently tops the js-framework-benchmark for update speed. SolidStart provides routing and SSR. Preact Signals bring a similar model to Preact/React, and the TC39 Signals proposal is inspired by Solid's design. Its ecosystem is smaller than React's, which is the main trade-off.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Destructuring props (<code>function Card({ title })</code>) and losing reactivity.</li><li>Forgetting the parentheses: <code>{count}</code> passes the function, <code>{count()}</code> reads it.</li><li>Using <code>array.map</code> instead of <code>&lt;For&gt;</code> (recreates all rows).</li><li>Expecting early returns or conditionals in the component body to re-run.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Read signals inside JSX or effects, not once at the top of the component.</li><li>Use <code>&lt;Show&gt;</code>/<code>&lt;For&gt;</code> for control flow.</li><li><code>createMemo</code> for expensive derivations.</li><li>Access props as <code>props.x</code>.</li></ol>` }
  ],
  recap: [
    'Solid uses JSX but components run once.',
    'Signals are getter functions; reading inside JSX creates an effect.',
    'createMemo derives; createEffect tracks automatically.',
    'Use <Show>, <For>, <Switch> for control flow.',
    'Do not destructure props.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'solid-once', title: 'Components that run once',
      instructions: '<p>Build Solid\'s core in vanilla JS. Write <code>createSignal(v)</code> returning <code>[get, set]</code> (set accepts a value or an updater), and <code>createEffect(fn)</code> that tracks the signals read while it runs and re-runs when they change. Then write <code>Counter(target)</code> as Solid would compile it: it runs once (increment <code>window.bodyRuns</code>), creates a button with a Text node, and binds the text node to <code>count()</code> with an effect. Clicking calls <code>setCount(c =&gt; c + 1)</code>.</p>',
      html: '<div id="app"></div>',
      starter: `let running = null;
window.bodyRuns = 0;

function createSignal(value) {
  return [() => value, v => { value = v; }];
}

function createEffect(fn) {
  fn();
}

function Counter(target) {
  window.bodyRuns++;
  const [count, setCount] = createSignal(0);
  const button = document.createElement('button');
  button.textContent = 'Clicked ' + count() + ' times';   // read once: never updates
  button.onclick = () => setCount(c => c + 1);
  target.append(button);
}

Counter(document.getElementById('app'));`,
      solution: `let running = null;
window.bodyRuns = 0;

function createSignal(value) {
  const subs = new Set();
  const get = () => { if (running) subs.add(running); return value; };
  const set = v => {
    const next = typeof v === 'function' ? v(value) : v;
    if (Object.is(next, value)) return;
    value = next;
    [...subs].forEach(run => run());
  };
  return [get, set];
}

function createEffect(fn) {
  const run = () => { const prev = running; running = run; try { fn(); } finally { running = prev; } };
  run();
}

function Counter(target) {
  window.bodyRuns++;
  const [count, setCount] = createSignal(0);
  const button = document.createElement('button');
  const num = document.createTextNode('');
  button.append('Clicked ', num, ' times');
  createEffect(() => { num.data = String(count()); });
  button.onclick = () => setCount(c => c + 1);
  target.append(button);
}

Counter(document.getElementById('app'));`,
      tests: `
        const b = doc.querySelector('#app button');
        test('renders', () => assertEqual(b.textContent, 'Clicked 0 times'));
        test('updates the text', () => { b.click(); b.click(); assertEqual(b.textContent, 'Clicked 2 times'); });
        test('component body ran once', () => assertEqual(window.bodyRuns, 1));
        test('signal API', () => { const [g, s] = createSignal(1); let seen = []; createEffect(() => seen.push(g())); s(5); s(x => x + 1); s(6); assertEqual(seen, [1, 5, 6]); });
      `,
      hint: 'Signals keep subscribers; createEffect sets `running` while calling fn. Bind a Text node with createEffect(() => { num.data = String(count()) }).'
    },
    {
      kind: 'scenario', type: 'choice', id: 'solid-destructure', title: 'The name never changes',
      instructions: '<p>A Solid component <code>function Greeting({ name }) { return &lt;h1&gt;Hello {name}&lt;/h1&gt;; }</code> always shows the first name even when the parent\'s signal changes. Why?</p>',
      options: [
        { text: 'Destructuring read props.name once when the component ran; use props.name inside JSX', why: 'Props are reactive getters; reading them in JSX creates the effect.' },
        { text: 'Solid does not support props', why: 'It does.' },
        { text: 'The parent must re-render', why: 'Solid components never re-render.' },
        { text: 'Use useState', why: 'React API, not Solid.' }
      ],
      answer: 0,
      hint: 'When does the component body run?'
    }
  ],
  quiz: [
    { q: 'How many times does a Solid component function run?', options: ['Once', 'On every state change', 'Twice in dev'], answer: 0, explain: 'Effects do the updating.' },
    { q: 'In Solid, how do you read a signal count?', options: ['count()', 'count.value', 'count'], answer: 0, explain: 'Getter function.' },
    { q: 'Solid\'s list component is:', options: ['<For each={...}>', 'v-for', '@for'], answer: 0, explain: 'Keyed by reference.' },
    { q: 'Why not destructure props in Solid?', options: ['It reads them once and loses reactivity', 'Syntax error', 'Slower bundle'], answer: 0, explain: 'Use props.x or splitProps.' },
    { q: 'createEffect needs a dependency array?', options: ['No, it tracks automatically', 'Yes', 'Only for objects'], answer: 0, explain: 'Unlike useEffect.' }
  ],
  project: {
    id: 'solid-project', title: 'Port a React component to Solid',
    kind: 'decision',
    instructions: '<p>Port this React component to Solid and list what changes: <code>useState</code> for query and results, <code>useEffect</code> with <code>[query]</code> to fetch (with an ignore flag), <code>useMemo</code> to sort, <code>results.map(r =&gt; &lt;Row key={r.id} .../&gt;)</code>, and a conditional spinner with <code>&amp;&amp;</code>.</p>',
    prompts: [{ label: 'The Solid version (outline).', rows: 8 }, { label: 'What you removed and why.', rows: 3 }],
    checklist: ['createSignal for query.', 'createResource(query, fetcher) for results.', 'createMemo for sorting.', '<For> and <Show>.', 'No dependency arrays, no keys, no memo/useCallback.'],
    model: '<pre>const [query, setQuery] = createSignal("");\nconst [results] = createResource(query, q =&gt; api.search(q));\nconst sorted = createMemo(() =&gt; [...(results() ?? [])].sort(byName));\nreturn &lt;&gt;\n  &lt;input value={query()} onInput={e =&gt; setQuery(e.currentTarget.value)} /&gt;\n  &lt;Show when={!results.loading} fallback={&lt;Spinner/&gt;}&gt;\n    &lt;For each={sorted()}&gt;{r =&gt; &lt;Row row={r} /&gt;}&lt;/For&gt;\n  &lt;/Show&gt;\n&lt;/&gt;;</pre><p>Removed: dependency arrays (tracking is automatic), the ignore flag (createResource handles stale responses), keys (For tracks items), memo/useCallback (no re-renders to optimise).</p>',
    hint: 'Same shape, but signals instead of re-renders.'
  }
});

window.LESSONS.push({
  id: 'webcomponents',
  title: 'Web Components, Lit and Preact',
  summary: 'The browser\'s own component model (custom elements, Shadow DOM, templates and slots), Lit as a thin layer on top, and Preact as a 4 KB React alternative.',
  sections: [
    { heading: 'The problem', html: `<p>A company has apps in React, Angular and Vue, plus a legacy server-rendered site. The design system team wants one button, one date picker and one header that work in all of them. Framework components only work in their own framework; <b>Web Components</b> are built into the browser and work everywhere.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Custom elements</b>: <code>class StarRating extends HTMLElement</code> + <code>customElements.define('star-rating', StarRating)</code>. Names must contain a hyphen.</li><li>Lifecycle callbacks: <code>constructor</code>, <code>connectedCallback</code> (added to the page), <code>disconnectedCallback</code>, <code>attributeChangedCallback(name, old, value)</code> for attributes listed in <code>static observedAttributes</code>.</li><li><b>Shadow DOM</b>: <code>this.attachShadow({ mode: 'open' })</code> gives the element a private DOM tree; page CSS does not get in, its CSS does not get out. <code>&lt;slot&gt;</code> shows light-DOM children inside it; <code>::part()</code> and CSS custom properties allow controlled styling.</li><li>Communicate with attributes/properties in and <code>CustomEvent</code>s out (<code>bubbles: true, composed: true</code> to cross the shadow boundary).</li><li><b>Lit</b> (~5 KB) adds reactive properties, efficient templates with <code>html\`...\`</code> tagged literals, and scoped styles.</li><li><b>Preact</b> (~4 KB) implements the React API (hooks, JSX) with a tiny virtual DOM; <code>preact/compat</code> runs many React libraries.</li></ul><p>Explore the lifecycle and the shadow boundary in the 3D lab.</p>` },
    { heading: 'Under the hood', html: `<p>When the parser meets <code>&lt;star-rating&gt;</code> before the class is defined, it creates an "undefined" element; <code>customElements.define</code> later <b>upgrades</b> every existing instance (running the constructor and callbacks). Events from inside a shadow root are <b>retargeted</b>: outside listeners see the host element as <code>event.target</code>. An event only leaves the shadow root if it is <code>composed</code>. Lit batches property changes and re-renders asynchronously, updating only the dynamic parts of its template (it remembers where each <code>${'${}'}</code> expression went, like a compiled template). React 19 supports custom elements fully, passing properties and events correctly.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Lit
import { LitElement, html, css } from 'lit';
class StarRating extends LitElement {
  static properties = { value: { type: Number, reflect: true }, max: { type: Number } };
  static styles = css\`button { background: none; border: 0; font-size: 22px; color: var(--star, #d99a12) }\`;
  constructor() { super(); this.value = 0; this.max = 5; }
  render() {
    return html\`\${[...Array(this.max)].map((_, i) =&gt; html\`
      &lt;button aria-label="\${i + 1} stars" @click=\${() =&gt; this.pick(i + 1)}&gt;\${i &lt; this.value ? '★' : '☆'}&lt;/button&gt;\`)}\`;
  }
  pick(v) { this.value = v; this.dispatchEvent(new CustomEvent('change', { detail: v, bubbles: true, composed: true })); }
}
customElements.define('star-rating', StarRating);

// used anywhere: plain HTML, React, Vue, Angular
&lt;star-rating value="3"&gt;&lt;/star-rating&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>Design systems built on Web Components: Adobe Spectrum Web Components, Salesforce Lightning, SAP UI5, Shoelace/Web Awesome, GitHub's Catalyst elements. YouTube's front end was built on Polymer/Lit. Stencil compiles components to Web Components. Preact is used by Uber, Etsy and many embeddable widgets for its size.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Events that do not cross the shadow boundary (missing <code>composed: true</code>).</li><li>Expecting global CSS (Tailwind, Bootstrap) to style inside Shadow DOM.</li><li>Passing objects via attributes (strings only); use properties.</li><li>Server-side rendering expectations: Declarative Shadow DOM is needed.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use Web Components (often with Lit) for cross-framework design systems and embeds.</li><li>Expose styling via CSS custom properties and <code>::part</code>.</li><li>Attributes for simple values, properties for complex data, CustomEvents for output.</li><li>Choose Preact when you want React\'s API at a fraction of the size.</li></ol>` }
  ],
  recap: [
    'Custom elements are classes registered with customElements.define.',
    'Shadow DOM isolates markup and CSS; slots project light DOM.',
    'Attributes/properties in, CustomEvents (composed) out.',
    'Lit adds reactive properties and fast templates.',
    'Preact is a tiny React-compatible library.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'wc-rating', title: 'A native <star-rating> custom element',
      instructions: '<p>Real browser APIs, no library. Finish <code>StarRating</code>:</p><ul><li>attach an <b>open shadow root</b> in the constructor,</li><li>observe the <code>value</code> and <code>max</code> attributes (defaults 0 and 5) and re-render when they change,</li><li>render <code>max</code> buttons with class <code>star</code> showing <code>★</code> up to <code>value</code> and <code>☆</code> after it,</li><li>clicking star <i>n</i> sets the <code>value</code> attribute to <i>n</i> and dispatches a <code>CustomEvent(\'rating-change\', { detail: n, bubbles: true, composed: true })</code>.</li></ul>',
      html: '<star-rating value="2"></star-rating>\n<p id="out">No rating yet</p>',
      starter: `class StarRating extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '★★☆☆☆';
  }
}
customElements.define('star-rating', StarRating);

document.addEventListener('rating-change', e => { document.getElementById('out').textContent = 'You picked ' + e.detail; });`,
      solution: `class StarRating extends HTMLElement {
  static observedAttributes = ['value', 'max'];
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const n = Number(b.dataset.n);
      this.setAttribute('value', String(n));
      this.dispatchEvent(new CustomEvent('rating-change', { detail: n, bubbles: true, composed: true }));
    });
  }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { this.render(); }
  render() {
    const value = Number(this.getAttribute('value') || 0), max = Number(this.getAttribute('max') || 5);
    this.shadowRoot.innerHTML = '<style>button{background:none;border:0;font-size:22px;color:#d99a12;cursor:pointer}</style>' +
      Array.from({ length: max }, (_, i) => '<button class="star" data-n="' + (i + 1) + '" aria-label="' + (i + 1) + ' stars">' + (i < value ? '★' : '☆') + '</button>').join('');
  }
}
customElements.define('star-rating', StarRating);

document.addEventListener('rating-change', e => { document.getElementById('out').textContent = 'You picked ' + e.detail; });`,
      tests: `
        const el = doc.querySelector('star-rating');
        const stars = () => [...el.shadowRoot.querySelectorAll('.star')];
        test('shadow root with stars', () => { assert(el.shadowRoot, 'attachShadow({ mode: "open" })'); assertEqual(stars().map(s => s.textContent).join(''), '★★☆☆☆'); });
        test('observes attributes', () => { el.setAttribute('max', '3'); assertEqual(stars().length, 3); el.setAttribute('max', '5'); el.setAttribute('value', '4'); assertEqual(stars().map(s => s.textContent).join(''), '★★★★☆'); });
        test('click dispatches a composed event', () => { stars()[2].click(); assertEqual(el.getAttribute('value'), '3'); assertEqual(doc.getElementById('out').textContent, 'You picked 3'); });
        test('page CSS cannot reach inside', () => assertEqual(doc.querySelectorAll('.star').length, 0, 'Stars should live in the shadow root, not the page DOM.'));
      `,
      hint: 'static observedAttributes = ["value", "max"]; attachShadow in the constructor; render into this.shadowRoot; dispatch new CustomEvent(..., { bubbles: true, composed: true }).'
    },
    {
      kind: 'scenario', type: 'sort', id: 'wc-which', title: 'Web Component, Lit, Preact or a framework?',
      instructions: '<p>Choose the best fit.</p>',
      buckets: ['Web Components / Lit', 'Preact', 'React / Vue / Angular app'],
      items: [
        { text: 'A button and date picker used by React, Angular and Vue teams', bucket: 'Web Components / Lit', why: 'Framework-neutral.' },
        { text: 'A 10 KB chat widget that reuses existing React hooks code', bucket: 'Preact', why: 'React API, tiny size.' },
        { text: 'A large internal app with routing, forms and many pages', bucket: 'React / Vue / Angular app', why: 'Full ecosystem.' },
        { text: 'A "cookie consent" banner embedded on many unknown sites', bucket: 'Web Components / Lit', why: 'Shadow DOM isolation.' }
      ],
      hint: 'Neutral and isolated, small React, or full app.'
    }
  ],
  quiz: [
    { q: 'Custom element names must:', options: ['Contain a hyphen', 'Be uppercase', 'Start with x-'], answer: 0, explain: 'e.g. star-rating.' },
    { q: 'Which callback runs when an observed attribute changes?', options: ['attributeChangedCallback', 'connectedCallback', 'render'], answer: 0, explain: 'List them in observedAttributes.' },
    { q: 'An event from inside Shadow DOM reaches page listeners when:', options: ['It is created with composed: true (and bubbles)', 'Always', 'Never'], answer: 0, explain: 'Composed crosses the boundary.' },
    { q: 'Lit is:', options: ['A small library for building Web Components', 'A CSS framework', 'A bundler'], answer: 0, explain: '~5 KB.' },
    { q: 'Preact is best described as:', options: ['A tiny React-compatible library', 'A Vue fork', 'A compiler'], answer: 0, explain: 'preact/compat for React libraries.' }
  ],
  project: {
    id: 'wc-project', title: 'A cross-framework design system',
    kind: 'decision',
    instructions: '<p>Plan a design system used by React, Angular and Vue apps and a server-rendered site: tokens, 25 components, theming per brand, accessibility, docs. Decide the technology and how each framework consumes it.</p>',
    prompts: [{ label: 'Technology and structure.', rows: 4 }, { label: 'Framework integration and theming.', rows: 4 }],
    checklist: ['Web Components (Lit or Stencil) as the core.', 'Design tokens as CSS custom properties.', 'Thin framework wrappers for typed props/events.', '::part and custom properties for theming.', 'Storybook docs and a11y tests.'],
    model: '<p>Core: Lit components in a monorepo, design tokens compiled to CSS custom properties (one file per brand). Consumers: plain HTML uses the elements directly; React 19 uses them directly (or generated wrappers for typed props); Vue marks them as custom elements in compilerOptions; Angular uses <code>CUSTOM_ELEMENTS_SCHEMA</code> or wrapper directives. Theming through custom properties and <code>::part</code>. Docs in Storybook with axe checks; visual regression tests with Playwright.</p>',
    hint: 'Neutral core, thin wrappers, tokens as CSS variables.'
  }
});

window.LESSONS.push({
  id: 'choosefw',
  title: 'Choosing a frontend framework',
  summary: 'A practical way to pick React, Vue, Angular, Svelte, Solid or none: team skills, app type, ecosystem, hiring, performance budgets, longevity, and when plain HTML plus a little JavaScript is best.',
  sections: [
    { heading: 'The problem', html: `<p>Framework debates generate more heat than light. The "best" framework depends on the people building the app, what the app is, and how long it must live. A decision written down with criteria is easier to defend and revisit than a vote on favourites.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Team</b>: what do people know? What can you hire for locally? React has the largest pool; Angular is common in enterprises; Vue is popular in Europe and Asia.</li><li><b>App type</b>: content site (mostly static: consider Astro or server rendering with little JS), app with many forms and teams (Angular or React with chosen libraries), embeddable widget (Svelte, Preact, Lit), highly interactive dashboard (any; Solid or Svelte if updates are heavy).</li><li><b>Ecosystem</b>: component libraries, data grids, maps, auth SDKs, React Native for mobile reuse.</li><li><b>Performance budget</b>: bundle size, low-end devices, SEO and server rendering needs (meta-frameworks, Chapter 15).</li><li><b>Longevity</b>: backing (Meta, Google, open-source foundations), release cadence, upgrade tooling.</li><li><b>"No framework"</b>: server-rendered HTML plus HTMX or a few small scripts is often the right answer for CRUD sites.</li></ul><p>Use the weighted matrix in the widget for your own case.</p>` },
    { heading: 'Under the hood', html: `<p>The frameworks differ in their update model (virtual DOM: React, Preact; signals: Vue, Angular, Solid, Svelte 5, Preact Signals; compiled: Svelte, Angular, Solid's JSX, the React Compiler), but all modern options are fast enough for typical apps; architecture (what you render, how much JS you ship, how you fetch data) matters more than the framework. Convergence is real: React added a compiler, Angular added signals, Vue is adding a compiler-driven "Vapor mode", Svelte adopted signals. Skills transfer more than ever.</p>` },
    { heading: 'Worked example', html: `<pre><code>Decision record: frontend for "Clinic Booking"  (ADR-014)

Context   12 devs (8 know React, 2 Angular), patients on cheap Android phones,
          needs SEO for clinic pages, a staff dashboard, a future mobile app.
Options   Next.js (React) · Nuxt (Vue) · Angular + SSR · SvelteKit
Criteria  (weight)  Next  Nuxt  Angular  SvelteKit
  Team skills  (5)    5     2      3        2
  Mobile reuse (3)    5     2      2        2     (React Native)
  Perf on low-end (3) 3     4      3        5
  SEO / SSR    (3)    5     5      4        5
  Ecosystem    (2)    5     4      4        3
Weighted total        74    51     50       52
Decision  Next.js. Mitigate perf with server components, image optimisation,
          and a JS budget of 150 KB per route enforced in CI.</code></pre>` },
    { heading: 'In real tools', html: `<p>The State of JS and Stack Overflow surveys show usage and satisfaction trends. js-framework-benchmark compares raw update speed. Bundlephobia and pkg-size show library costs. Architecture Decision Records (ADRs) document the choice so future teams know why.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Choosing by benchmark alone.</li><li>Picking the newest framework for a 10-year enterprise app with no team experience.</li><li>Adding a SPA framework to a mostly static content site.</li><li>Rewriting a working app because a different framework is fashionable.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Write criteria and weights before discussing favourites.</li><li>Prototype the riskiest screen in the top two options.</li><li>Record the decision (ADR) with what would make you revisit it.</li><li>Prefer incremental migration over big rewrites.</li></ol>` }
  ],
  recap: [
    'Team skills and hiring usually matter most.',
    'Match the tool to the app type; sometimes no framework is best.',
    'Ecosystem and mobile reuse can decide close calls.',
    'All modern frameworks are fast; architecture matters more.',
    'Write the decision down with criteria and weights.'
  ],
  exercises: [
    {
      id: 'choose-matrix', title: 'A weighted decision matrix',
      instructions: '<p>Write <code>rank(weights, scores)</code>. <code>weights</code> maps criteria to weights; <code>scores</code> maps each option to its scores per criterion (missing scores count as 0). Return an array of <code>{ option, total }</code> sorted by total descending (ties: alphabetical by option).</p>',
      starter: `function rank(weights, scores) {

}

const weights = { team: 5, mobile: 3, perf: 3 };
const scores = { next: { team: 5, mobile: 5, perf: 3 }, sveltekit: { team: 2, mobile: 2, perf: 5 } };
console.log(rank(weights, scores));   // [{ option: 'next', total: 49 }, { option: 'sveltekit', total: 31 }]`,
      solution: `function rank(weights, scores) {
  return Object.entries(scores)
    .map(([option, s]) => ({ option, total: Object.entries(weights).reduce((sum, [c, w]) => sum + w * (s[c] || 0), 0) }))
    .sort((a, b) => b.total - a.total || a.option.localeCompare(b.option));
}

const weights = { team: 5, mobile: 3, perf: 3 };
const scores = { next: { team: 5, mobile: 5, perf: 3 }, sveltekit: { team: 2, mobile: 2, perf: 5 } };
console.log(rank(weights, scores));   // [{ option: 'next', total: 49 }, { option: 'sveltekit', total: 31 }]`,
      tests: `
        test('example', () => assertEqual(rank({ team: 5, mobile: 3, perf: 3 }, { next: { team: 5, mobile: 5, perf: 3 }, sveltekit: { team: 2, mobile: 2, perf: 5 } }), [{ option: 'next', total: 49 }, { option: 'sveltekit', total: 31 }]));
        test('missing scores are 0', () => assertEqual(rank({ a: 2, b: 1 }, { x: { a: 1 } }), [{ option: 'x', total: 2 }]));
        test('ties alphabetical', () => assertEqual(rank({ a: 1 }, { vue: { a: 3 }, angular: { a: 3 } }).map(r => r.option), ['angular', 'vue']));
      `,
      hint: 'map each option to a weighted sum, then sort by total and option name.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'choose-blog', title: 'A company blog',
      instructions: '<p>A company wants a fast, SEO-friendly blog and docs site with a newsletter signup form and a search box. Content is written in Markdown by non-developers. Best fit?</p>',
      options: [
        { text: 'A content-focused, mostly static site (Astro or another static generator) with small interactive islands', why: 'Ships almost no JavaScript; great SEO; Markdown first.' },
        { text: 'A client-side React SPA', why: 'Heavy JS and weaker SEO for content.' },
        { text: 'Angular with NgRx', why: 'Far more machinery than needed.' },
        { text: 'A custom framework', why: 'Unnecessary risk.' }
      ],
      answer: 0,
      hint: 'Mostly content, a little interactivity.'
    }
  ],
  quiz: [
    { q: 'Usually the strongest factor in choosing a framework is:', options: ['Team skills and hiring', 'Benchmark scores', 'Logo'], answer: 0, explain: 'People build the app.' },
    { q: 'For a mostly static content site, a good default is:', options: ['A static/content framework with islands of interactivity', 'A heavy SPA', 'Angular'], answer: 0, explain: 'Ship less JS.' },
    { q: 'Why might React win when a mobile app is planned?', options: ['React Native code and skills reuse', 'It is faster', 'It is required by stores'], answer: 0, explain: 'Shared knowledge and libraries.' },
    { q: 'Where should a framework decision be recorded?', options: ['An Architecture Decision Record', 'Nowhere', 'A chat message'], answer: 0, explain: 'Explain why and when to revisit.' },
    { q: 'Which statement about performance is most accurate?', options: ['Architecture and shipped JS matter more than framework choice for most apps', 'Only Solid is fast enough', 'Frameworks do not affect performance'], answer: 0, explain: 'All modern options are fast enough.' }
  ],
  project: {
    id: 'choose-project', title: 'Write a framework ADR',
    kind: 'decision',
    instructions: '<p>Pick a real or imagined project (e.g. a volunteer scheduling app for a charity with two part-time developers who know some JavaScript, users on old phones, and a need to work offline). Write a short Architecture Decision Record choosing the frontend approach.</p>',
    prompts: [{ label: 'Context and options.', rows: 4 }, { label: 'Criteria, weights and decision.', rows: 5 }, { label: 'Consequences and when to revisit.', rows: 3 }],
    checklist: ['Context names team, users and constraints.', 'At least three options including a no-framework or light option.', 'Weighted criteria.', 'Clear decision and mitigations.', 'Revisit trigger.'],
    model: '<p><b>Context:</b> 2 part-time devs, small budget, old Android phones, offline needed, simple CRUD. <b>Options:</b> server-rendered HTML + HTMX + a service worker; SvelteKit PWA; React + Vite PWA. <b>Criteria:</b> simplicity (5), offline (4), low-end perf (4), hiring volunteers (3), ecosystem (2). <b>Decision:</b> SvelteKit PWA (small bundles, offline with a service worker, easy learning curve). <b>Consequences:</b> smaller ecosystem; keep business logic in plain TS modules so it can move. <b>Revisit</b> if the team grows past five or a native app is needed.</p>',
    hint: 'Context, options, criteria, decision, consequences.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Svelte\'s main idea is:', options: ['Compile components into direct DOM updates', 'A bigger virtual DOM', 'Server-only rendering'], answer: 0, explain: 'No virtual DOM runtime.' },
  { q: 'In Solid, component functions:', options: ['Run once; signals update the DOM', 'Re-run on every change', 'Run on the server only'], answer: 0, explain: 'Fine-grained reactivity.' },
  { q: 'Shadow DOM gives a custom element:', options: ['Isolated markup and styles', 'Server rendering', 'A virtual DOM'], answer: 0, explain: 'Page CSS cannot leak in.' },
  { q: 'Preact is chosen mainly for:', options: ['React\'s API in about 4 KB', 'Its compiler', 'Built-in routing'], answer: 0, explain: 'Small size.' },
  { q: 'A sound framework choice starts with:', options: ['Written criteria and weights (team, app type, ecosystem)', 'The newest release', 'A benchmark'], answer: 0, explain: 'Then prototype and record an ADR.' }
);

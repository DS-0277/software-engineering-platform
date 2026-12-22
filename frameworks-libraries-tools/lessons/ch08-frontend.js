// Frameworks, Libraries & Tools · Chapter 8 · How frontend frameworks work
window.LESSONS.push({
  id: 'whyframeworks',
  title: 'Why frontend frameworks exist: the pain of updating the DOM by hand',
  summary: 'What goes wrong when every click has to find and patch the right elements, the idea UI = f(state), and what a framework takes off your hands.',
  sections: [
    { heading: 'The problem', html: `<p>A shopping cart page shows the items, a badge with the item count in the header, a subtotal, a "Free shipping!" banner over €50 and a disabled Checkout button when the cart is empty. Adding one item has to update five places. With plain DOM code, every event handler must remember every place that depends on the data. Forget one and the badge says 2 while the list shows 3. As the page grows, the number of "when X changes, also update Y" links grows faster than the code.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Imperative</b> UI code says <i>how</i> to change the screen: find the element, set its text, add a class, remove a row.</li><li><b>Declarative</b> UI code says <i>what</i> the screen should look like for the current data: <code>UI = f(state)</code>. You change the state; the framework works out the DOM changes.</li><li><b>State</b> is the data that can change (cart items, the open tab, form input). Everything else on screen is <b>derived</b> from it (the count, the subtotal, whether the banner shows).</li><li>A framework gives you: a way to describe UI from state, a <b>reactivity</b> system that notices state changes, an efficient way to <b>update the DOM</b>, and <b>components</b> to split the page into reusable pieces.</li></ul><p>In the widget, add items in both modes. The manual version has a deliberate missing update; the declarative version cannot forget, because it recomputes everything from the state.</p>` },
    { heading: 'Under the hood', html: `<p>Re-creating the whole page on every change would be simplest, but it is slow and it throws away things the browser keeps inside elements: focus, cursor position, scroll position, half-typed input, running CSS transitions. So frameworks compute the <i>smallest</i> set of DOM operations that turns the old screen into the new one. They do it in one of three ways (next lessons): compare two virtual trees (React, Vue, Preact), track exactly which state each piece of DOM reads (Solid, Vue's reactivity, Angular signals, Svelte 5), or compile templates into direct update code (Svelte, Angular's compiler, Vue's compiler optimisations).</p><p>Frameworks also batch updates: five state changes in one click become one DOM update, after the handler finishes.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Imperative: every handler patches every dependent place
addBtn.onclick = () =&gt; {
  cart.push(item);
  list.append(rowFor(item));
  badge.textContent = cart.length;
  total.textContent = format(sum(cart));
  // forgot: banner and the checkout button
};

// Declarative: one function from state to UI
function CartView({ cart }) {
  const subtotal = sum(cart);
  return (
    &lt;section&gt;
      &lt;span className="badge"&gt;{cart.length}&lt;/span&gt;
      &lt;ul&gt;{cart.map(i =&gt; &lt;li key={i.id}&gt;{i.name}&lt;/li&gt;)}&lt;/ul&gt;
      &lt;p&gt;{format(subtotal)}&lt;/p&gt;
      {subtotal &gt;= 50 &amp;&amp; &lt;p className="banner"&gt;Free shipping!&lt;/p&gt;}
      &lt;button disabled={cart.length === 0}&gt;Checkout&lt;/button&gt;
    &lt;/section&gt;
  );
}
// the click handler only changes state: setCart([...cart, item])</code></pre>` },
    { heading: 'In real tools', html: `<p>Before frameworks, jQuery made imperative DOM code shorter but not safer. Backbone and Knockout (2010) added models and data binding; AngularJS (2010) brought two-way binding; React (2013) made "re-render from state" mainstream; Vue (2014) and Svelte (2016) followed with templates and compilers. Today the big four are React, Vue, Angular and Svelte, with Solid, Preact, Lit and htmx for particular needs. Small sites can still be plain HTML plus a little JavaScript, or server-rendered pages with htmx or Alpine.js sprinkled on top.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Storing derived values in state (a separate <code>count</code> next to <code>items</code>) so they can disagree.</li><li>Reaching into the DOM by hand inside a framework app (<code>document.querySelector</code> then setting text): the framework will overwrite it on the next render.</li><li>Adding a framework to a page that only needs a form and a menu.</li><li>Thinking the framework makes the app fast by itself: it makes correct updates easy, speed still depends on how much you render.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Keep the minimum state; compute everything else from it.</li><li>Change state, never the DOM, in event handlers.</li><li>Pick the lightest tool that fits: static HTML, a sprinkle library, or a full framework.</li><li>Learn one framework deeply; the ideas carry over to the others.</li></ol>` }
  ],
  recap: [
    'Imperative code must remember every place that depends on data; declarative code recomputes the UI from state.',
    'UI = f(state): change state, the framework updates the DOM.',
    'Keep minimal state and derive the rest.',
    'Frameworks find the smallest DOM change and batch updates.',
    'Virtual DOM, fine-grained reactivity and compilers are the three update strategies.'
  ],
  exercises: [
    {
      id: 'why-render', title: 'UI as a function of state',
      instructions: '<p>Write <code>renderCart(state)</code> that returns an HTML string for <code>state = { items: [{ name, price }] }</code>:</p><ul><li><code>&lt;span class="badge"&gt;N&lt;/span&gt;</code> with the item count,</li><li>a <code>&lt;ul&gt;</code> with one <code>&lt;li&gt;</code> per item name,</li><li><code>&lt;p&gt;Total: €X&lt;/p&gt;</code> with the sum (no rounding needed),</li><li><code>&lt;p class="banner"&gt;Free shipping!&lt;/p&gt;</code> only when the total is 50 or more,</li><li><code>&lt;button disabled&gt;Checkout&lt;/button&gt;</code> when empty, otherwise <code>&lt;button&gt;Checkout&lt;/button&gt;</code>.</li></ul><p>Join the parts with no separators. Because everything comes from <code>state</code>, nothing can get out of sync.</p>',
      starter: `function renderCart(state) {

}

console.log(renderCart({ items: [{ name: 'Mug', price: 12 }, { name: 'Lamp', price: 40 }] }));`,
      solution: `function renderCart(state) {
  const total = state.items.reduce((s, i) => s + i.price, 0);
  return '<span class="badge">' + state.items.length + '</span>' +
    '<ul>' + state.items.map(i => '<li>' + i.name + '</li>').join('') + '</ul>' +
    '<p>Total: €' + total + '</p>' +
    (total >= 50 ? '<p class="banner">Free shipping!</p>' : '') +
    (state.items.length ? '<button>Checkout</button>' : '<button disabled>Checkout</button>');
}

console.log(renderCart({ items: [{ name: 'Mug', price: 12 }, { name: 'Lamp', price: 40 }] }));`,
      tests: `
        test('two items over 50', () => assertEqual(renderCart({ items: [{ name: 'Mug', price: 12 }, { name: 'Lamp', price: 40 }] }), '<span class="badge">2</span><ul><li>Mug</li><li>Lamp</li></ul><p>Total: €52</p><p class="banner">Free shipping!</p><button>Checkout</button>'));
        test('empty cart', () => assertEqual(renderCart({ items: [] }), '<span class="badge">0</span><ul></ul><p>Total: €0</p><button disabled>Checkout</button>'));
        test('under 50, no banner', () => assertEqual(renderCart({ items: [{ name: 'Pen', price: 3 }] }), '<span class="badge">1</span><ul><li>Pen</li></ul><p>Total: €3</p><button>Checkout</button>'));
      `,
      hint: 'Compute the total once with reduce, then build each part from state.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'why-state', title: 'State or derived?',
      instructions: '<p>A to-do app. Which values must be stored as state, and which should be computed from it?</p>',
      buckets: ['State', 'Derived'],
      items: [
        { text: 'The list of to-dos with their done flags', bucket: 'State', why: 'This is the data the user changes.' },
        { text: 'The current filter (All / Active / Done)', bucket: 'State', why: 'A user choice that can change.' },
        { text: 'What the user has typed in the new to-do box', bucket: 'State', why: 'Input text is state until it is submitted.' },
        { text: '"3 items left"', bucket: 'Derived', why: 'Count the to-dos that are not done.' },
        { text: 'The visible list after filtering', bucket: 'Derived', why: 'Filter the list by the current filter.' },
        { text: 'Whether "Clear completed" is shown', bucket: 'Derived', why: 'True when any to-do is done.' }
      ],
      hint: 'If you can calculate it from other values, it is derived.'
    }
  ],
  quiz: [
    { q: 'Declarative UI code describes:', options: ['What the screen should look like for the current state', 'Each DOM operation in order', 'The CSS only'], answer: 0, explain: 'UI = f(state).' },
    { q: 'Why not rebuild the whole page with innerHTML on every change?', options: ['It is slow and loses focus, cursor, scroll and input', 'Browsers forbid it', 'It breaks CSS'], answer: 0, explain: 'Frameworks patch the minimum.' },
    { q: 'A separate "count" stored next to the items array is risky because:', options: ['The two can disagree', 'Numbers are slow', 'Frameworks cannot store numbers'], answer: 0, explain: 'Derive it instead.' },
    { q: 'In a framework app, an event handler should:', options: ['Change state', 'Edit the DOM directly', 'Reload the page'], answer: 0, explain: 'The framework updates the DOM.' },
    { q: 'Which is NOT one of the three update strategies?', options: ['Polling the server every second', 'Virtual DOM diffing', 'Fine-grained signals'], answer: 0, explain: 'The third is compile-time update code.' }
  ],
  project: {
    id: 'why-project', title: 'Framework or not?',
    kind: 'decision',
    instructions: '<p>Three projects land on your desk: (a) a five-page marketing site with a contact form, (b) an internal dashboard with filters, live charts and editable tables, (c) a server-rendered Django shop that needs an "add to cart" button that updates the header badge without reloading. Recommend an approach for each.</p>',
    prompts: [{ label: 'Approach for each project and why.', rows: 5 }, { label: 'What would make you change your mind?', rows: 3 }],
    checklist: ['Static HTML or a static site generator for (a).', 'A component framework for (b).', 'A sprinkle (htmx, Alpine, a small script) for (c).', 'Reasons based on how much changing state each has.', 'A trigger that would move each to a heavier or lighter option.'],
    model: '<p>(a) Static site (Astro or plain HTML), a few lines of JavaScript for the form: almost no state. (b) React or Vue: many interacting pieces of state (filters, table edits, chart data) is exactly what frameworks solve. (c) Keep Django templates; use htmx to swap the badge fragment, or a tiny script. If (a) grows a logged-in area, or (c) turns into a checkout wizard with many steps, move up to islands or a framework.</p>',
    hint: 'Count how much state changes on the page.'
  }
});

window.LESSONS.push({
  id: 'components',
  title: 'Components and declarative UI',
  summary: 'Splitting a screen into components, inputs (props) and outputs (events), composition with children, and what a virtual element really is.',
  sections: [
    { heading: 'The problem', html: `<p>A product page has the same star rating in three places, a header shared by every page and a price display with tricky currency rules. Copy-pasting the markup means fixing a bug three times. And a 2,000-line page template is impossible to reason about.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>component</b> is a reusable piece of UI with its own markup, logic and (optionally) styles and state: <code>&lt;StarRating value={4} /&gt;</code>.</li><li>Data flows <b>down</b> as <b>props</b> (inputs): the parent decides the value.</li><li>Changes flow <b>up</b> as <b>events</b> (outputs): a child calls <code>onChange</code> or emits <code>change</code>; the parent updates its state.</li><li><b>Composition</b>: components contain other components, and can accept <b>children</b> or <b>slots</b> to wrap any content (a <code>&lt;Card&gt;</code> that frames whatever you put inside).</li><li>The whole page becomes a <b>component tree</b> with the app at the root.</li></ul><p>Build a small tree in the widget, then change a prop at the top and watch which components receive new values.</p>` },
    { heading: 'Under the hood', html: `<p>When a component runs, it does not create DOM nodes. It returns a description: a <b>virtual element</b>, a plain object like <code>{ type: 'button', props: { disabled: true }, children: ['Buy'] }</code>. JSX <code>&lt;button disabled&gt;Buy&lt;/button&gt;</code> compiles to <code>createElement('button', { disabled: true }, 'Buy')</code>, which builds that object. Vue templates and Angular templates compile to functions that do the same job. If <code>type</code> is a function (another component), the framework calls it with the props to get its description, and so on down to plain elements. These objects are cheap to create and compare, which is what makes the next lesson's diffing possible.</p>` },
    { heading: 'Worked example', html: `<pre><code>function Price({ amount, currency = 'EUR' }) {
  return &lt;span className="price"&gt;{new Intl.NumberFormat('en', { style: 'currency', currency }).format(amount)}&lt;/span&gt;;
}

function Card({ title, children }) {
  return &lt;article className="card"&gt;&lt;h3&gt;{title}&lt;/h3&gt;{children}&lt;/article&gt;;
}

function ProductCard({ product, onAdd }) {
  return (
    &lt;Card title={product.name}&gt;
      &lt;Price amount={product.price} /&gt;
      &lt;button onClick={() =&gt; onAdd(product.id)}&gt;Add&lt;/button&gt;
    &lt;/Card&gt;
  );
}
// JSX above becomes: createElement(Card, { title: product.name }, createElement(Price, {...}), createElement('button', {...}, 'Add'))</code></pre>` },
    { heading: 'In real tools', html: `<p>React and Preact: function components, props, <code>children</code>. Vue: single-file components (<code>.vue</code>) with <code>props</code>, <code>emits</code> and <code>&lt;slot&gt;</code>. Angular: classes with <code>@Component</code>, <code>input()</code>, <code>output()</code> and <code>&lt;ng-content&gt;</code>. Svelte: <code>.svelte</code> files with <code>$props()</code> and snippets. Web Components: custom elements with attributes, events and <code>&lt;slot&gt;</code>, usable from any framework. Storybook shows each component on its own for development and review.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>A child changing its props directly (they belong to the parent).</li><li>"Prop drilling" a value through six layers that do not use it (later: context, provide/inject, DI).</li><li>Giant components that fetch, format, validate and render everything.</li><li>Splitting too early into dozens of one-line components no one can find.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Props down, events up.</li><li>Split when a piece is reused, has its own state, or makes the parent hard to read.</li><li>Prefer composition (children/slots) over many boolean props (<code>isRed</code>, <code>hasIcon</code>, <code>withBorder</code>...).</li><li>Keep presentational components free of data fetching; feed them props.</li></ol>` }
  ],
  recap: [
    'Components are reusable pieces of UI forming a tree.',
    'Props flow down; events flow up.',
    'Children and slots let components wrap other content.',
    'Components return virtual elements: plain objects describing the DOM.',
    'JSX and templates compile to createElement-style calls.'
  ],
  exercises: [
    {
      id: 'comp-h', title: 'Build createElement',
      instructions: '<p>Write <code>h(type, props, ...children)</code> returning <code>{ type, props, children }</code> where:</p><ul><li><code>props</code> is <code>{}</code> when <code>null</code> or missing,</li><li>nested arrays in <code>children</code> are flattened (from <code>.map()</code>),</li><li><code>null</code>, <code>undefined</code>, <code>false</code> and <code>true</code> children are dropped (from <code>cond &amp;&amp; ...</code>),</li><li>numbers become strings.</li></ul><p>This is what JSX compiles into.</p>',
      starter: `function h(type, props, ...children) {

}

console.log(JSON.stringify(h('ul', null, [1, 2].map(n => h('li', { key: n }, n)), false && h('p'))));`,
      solution: `function h(type, props, ...children) {
  const flat = children.flat(Infinity)
    .filter(c => c !== null && c !== undefined && c !== false && c !== true)
    .map(c => (typeof c === 'number' ? String(c) : c));
  return { type, props: props || {}, children: flat };
}

console.log(JSON.stringify(h('ul', null, [1, 2].map(n => h('li', { key: n }, n)), false && h('p'))));`,
      tests: `
        test('list', () => assertEqual(h('ul', null, [1, 2].map(n => h('li', { key: n }, n)), false && h('p')), { type: 'ul', props: {}, children: [{ type: 'li', props: { key: 1 }, children: ['1'] }, { type: 'li', props: { key: 2 }, children: ['2'] }] }));
        test('text', () => assertEqual(h('b', { id: 'x' }, 'Hi ', 'there'), { type: 'b', props: { id: 'x' }, children: ['Hi ', 'there'] }));
        test('drops booleans and null', () => assertEqual(h('div', null, null, true, undefined, 0), { type: 'div', props: {}, children: ['0'] }));
        test('component type kept', () => { const C = () => null; assertEqual(h(C, { a: 1 }).props, { a: 1 }); assert(h(C).type === C); });
      `,
      hint: 'children.flat(Infinity), then filter, then map numbers to strings. Note 0 stays.'
    },
    {
      id: 'comp-render', title: 'Render the tree to HTML',
      instructions: '<p>Write <code>renderToString(node)</code> for the objects from <code>h</code> (it is provided). Strings render as text. If <code>node.type</code> is a function, call it with <code>{ ...props, children }</code> and render the result. Otherwise output <code>&lt;type attr="value"&gt;children&lt;/type&gt;</code>. Skip the <code>key</code> prop and props whose value is a function (event handlers). Render <code>className</code> as <code>class</code>.</p>',
      starter: `const h = (type, props, ...children) => ({ type, props: props || {}, children: children.flat().filter(c => c != null && c !== false) });

function renderToString(node) {

}

const Card = ({ title, children }) => h('article', { className: 'card' }, h('h3', null, title), children);
console.log(renderToString(h(Card, { title: 'Mug' }, h('button', { onClick: () => {} }, 'Add'))));`,
      solution: `const h = (type, props, ...children) => ({ type, props: props || {}, children: children.flat().filter(c => c != null && c !== false) });

function renderToString(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (typeof node.type === 'function') return renderToString(node.type({ ...node.props, children: node.children }));
  const attrs = Object.entries(node.props)
    .filter(([k, v]) => k !== 'key' && typeof v !== 'function')
    .map(([k, v]) => ' ' + (k === 'className' ? 'class' : k) + '="' + v + '"').join('');
  return '<' + node.type + attrs + '>' + node.children.map(renderToString).join('') + '</' + node.type + '>';
}

const Card = ({ title, children }) => h('article', { className: 'card' }, h('h3', null, title), children);
console.log(renderToString(h(Card, { title: 'Mug' }, h('button', { onClick: () => {} }, 'Add'))));`,
      tests: `
        test('component with children', () => assertEqual(renderToString(h(Card, { title: 'Mug' }, h('button', { onClick: () => {} }, 'Add'))), '<article class="card"><h3>Mug</h3><button>Add</button></article>'));
        test('keys skipped', () => assertEqual(renderToString(h('ul', null, h('li', { key: 1, id: 'a' }, 'x'))), '<ul><li id="a">x</li></ul>'));
        test('nested components', () => { const B = (p) => h('b', null, p.children); assertEqual(renderToString(h(B, null, h(B, null, 'hi'))), '<b><b>hi</b></b>'); });
      `,
      hint: 'Three cases: text, function component (call it), element (attributes + children).'
    }
  ],
  quiz: [
    { q: 'In "props down, events up", a child that wants to change data should:', options: ['Call a callback or emit an event to the parent', 'Change its props', 'Edit the parent\'s DOM'], answer: 0, explain: 'The owner updates its state.' },
    { q: 'What does JSX compile to?', options: ['createElement calls that return plain objects', 'DOM nodes', 'HTML strings'], answer: 0, explain: 'Virtual elements.' },
    { q: 'Vue\'s equivalent of React children is:', options: ['Slots', 'Pipes', 'Directives'], answer: 0, explain: 'Angular uses ng-content.' },
    { q: '"Prop drilling" means:', options: ['Passing a prop through layers that do not use it', 'Testing props', 'Typing props'], answer: 0, explain: 'Context or DI help.' },
    { q: 'Why prefer composition over many boolean props?', options: ['Wrapping content is more flexible than one prop per variation', 'Booleans are slow', 'It is required by JSX'], answer: 0, explain: 'Avoids prop explosions.' }
  ],
  project: {
    id: 'comp-project', title: 'Break a page into components',
    kind: 'decision',
    instructions: '<p>Sketch the component tree for an online recipe page: site header with search and account menu, recipe title, photo gallery, a servings selector that rescales the ingredient list, numbered steps, a "save to favourites" heart, reviews with star ratings and a footer.</p>',
    prompts: [{ label: 'The component tree (indent children).', rows: 8 }, { label: 'Where does the servings state live and how does it reach the ingredient list?', rows: 3 }],
    checklist: ['A layout with Header/Footer shared by all pages.', 'Reusable StarRating used in reviews and summary.', 'Servings state in the nearest common parent of selector and ingredients.', 'Props down (servings), events up (onServingsChange).', 'Presentational components fed by props.'],
    model: '<pre>App\n  Layout\n    Header (SearchBox, AccountMenu)\n    RecipePage\n      RecipeHeader (Title, FavouriteButton, StarRating)\n      Gallery (Photo*)\n      ServingsSelector\n      IngredientList (IngredientRow*)\n      Steps (Step*)\n      Reviews (ReviewCard* → StarRating)\n    Footer</pre><p>RecipePage owns <code>servings</code>; it passes <code>value</code> + <code>onChange</code> to ServingsSelector and <code>servings</code> to IngredientList, which scales quantities. FavouriteButton emits <code>onToggle</code> up to whoever owns the user\'s favourites.</p>',
    hint: 'State lives in the closest common parent of the components that need it.'
  }
});

window.LESSONS.push({
  id: 'rendering',
  title: 'Rendering models: virtual DOM diffing, signals and compilers',
  summary: 'How React and Vue diff virtual trees, how keys work, how signals update only what depends on them, and how compilers like Svelte\'s turn templates into direct DOM updates.',
  sections: [
    { heading: 'The problem', html: `<p>A stock dashboard shows 500 prices that change several times a second. If every change re-runs the whole page and touches every row, the browser drops frames and typing in the search box lags. The framework must touch only the rows that changed, and it must do the work of finding them quickly.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Virtual DOM diffing</b> (React, Vue, Preact): re-run the component to get a new virtual tree, compare (<b>diff</b> or <b>reconcile</b>) it with the previous one, and apply only the differences to the real DOM.</li><li><b>Keys</b> tell the differ which list item is which (<code>key={item.id}</code>), so moving or deleting rows reuses the right DOM nodes.</li><li><b>Signals / fine-grained reactivity</b> (Solid, Vue refs, Angular signals, Preact signals, Svelte 5 runes): each piece of state knows exactly which computations and DOM bindings read it. Changing it re-runs only those, with no tree diff.</li><li><b>Compilers</b> (Svelte, Angular, Vue's template compiler): analyse the template at build time and generate code like <code>if (changed.price) text.data = price</code>.</li></ul><p>Step through the 3D lab to see one state change handled each way, and a mutation that no framework notices.</p>` },
    { heading: 'Under the hood', html: `<p>Comparing two arbitrary trees perfectly is O(n³). React's reconciler uses two cheap rules to make it O(n): elements of a <b>different type</b> are replaced entirely (no deeper comparison), and children of a list are matched by <b>key</b>. For each matched element it compares props and recurses into children. Without keys, it matches by position, so deleting the first row makes every later row "change".</p><p>Signals work the other way round. Reading a signal inside an <b>effect</b> or <b>computed</b> registers that effect as a subscriber (automatic dependency tracking via a global "currently running effect" variable). Writing the signal notifies only its subscribers. Vue combines both: reactivity decides <i>which components</i> re-render, then a (compiler-optimised) virtual DOM diff updates them.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Keyed diff: old [a, b, c] → new [b, c, d]
// with keys:    remove &lt;li a&gt;, keep b and c, insert &lt;li d&gt;     (2 DOM operations)
// without keys: li[0] text a→b, li[1] text b→c, li[2] text c→d  (3 changes, and any
//               input or focus inside the rows now belongs to the wrong item)

// Signals (Solid / Preact signals style)
const price = signal(10);
const qty = signal(2);
const total = computed(() =&gt; price.value * qty.value);   // tracks price and qty
effect(() =&gt; totalEl.textContent = total.value);           // tracks total
qty.value = 3;   // re-runs total, then the one effect: one text node updated</code></pre>` },
    { heading: 'In real tools', html: `<p>React 19 diffs a virtual tree; the React Compiler adds automatic memoisation so fewer components re-render. Vue 3 tracks reactive dependencies per component and uses a compiler-optimised virtual DOM; "Vapor mode" removes the virtual DOM entirely. Angular moved from zone.js "check everything" change detection to signals and zoneless apps. Svelte 5 compiles <code>$state</code> runes into signals. Solid has no virtual DOM at all: components run once and signals update the DOM directly.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Using the array index as a key in a list that can be reordered or filtered.</li><li>Mutating state in place (<code>items.push(x)</code> in React) so the framework sees the same reference and does not re-render.</li><li>Reading a signal outside a tracking context (once, at setup) and expecting it to update.</li><li>Worrying about the virtual DOM being "slow" before measuring.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use stable ids as keys.</li><li>In React, replace state with new objects/arrays; in signal frameworks, write through the signal.</li><li>Keep render functions pure: same inputs, same output, no side effects.</li><li>Profile (React DevTools, Vue DevTools, Angular DevTools) before optimising.</li></ol>` }
  ],
  recap: [
    'Virtual DOM: re-render, diff the trees, patch the differences.',
    'Different element types are replaced; list children are matched by key.',
    'Signals track their readers and update only those.',
    'Compilers generate direct update code from templates.',
    'Mutating state in place can hide changes from the framework.'
  ],
  exercises: [
    {
      id: 'render-keys', title: 'A keyed list diff',
      instructions: '<p>Write <code>diffKeys(oldKeys, newKeys)</code> returning <code>{ removed, added, kept }</code> arrays (each in the order they appear: <code>removed</code> in old order, <code>added</code> and <code>kept</code> in new order). This is the first step of keyed reconciliation.</p>',
      starter: `function diffKeys(oldKeys, newKeys) {

}

console.log(diffKeys(['a', 'b', 'c'], ['b', 'c', 'd']));`,
      solution: `function diffKeys(oldKeys, newKeys) {
  const oldSet = new Set(oldKeys), newSet = new Set(newKeys);
  return {
    removed: oldKeys.filter(k => !newSet.has(k)),
    added: newKeys.filter(k => !oldSet.has(k)),
    kept: newKeys.filter(k => oldSet.has(k))
  };
}

console.log(diffKeys(['a', 'b', 'c'], ['b', 'c', 'd']));`,
      tests: `
        test('shift', () => assertEqual(diffKeys(['a', 'b', 'c'], ['b', 'c', 'd']), { removed: ['a'], added: ['d'], kept: ['b', 'c'] }));
        test('reorder only', () => assertEqual(diffKeys(['a', 'b'], ['b', 'a']), { removed: [], added: [], kept: ['b', 'a'] }));
        test('all new', () => assertEqual(diffKeys([], ['x']), { removed: [], added: ['x'], kept: [] }));
      `,
      hint: 'Two Sets, three filters.'
    },
    {
      id: 'render-signals', title: 'Build signals with automatic tracking',
      instructions: '<p>Write <code>signal(value)</code> returning an object with a <code>value</code> getter/setter, and <code>effect(fn)</code> that runs <code>fn</code> at once and again whenever any signal it read changes. Track dependencies automatically: while an effect runs, every signal read registers it. Setting a signal to the same value (===) does nothing.</p>',
      starter: `let current = null;

function signal(initial) {

}

function effect(fn) {

}

const a = signal(1), b = signal(2);
effect(() => console.log('sum', a.value + b.value));
a.value = 5;   // logs sum 7
b.value = 2;   // same value: nothing`,
      solution: `let current = null;

function signal(initial) {
  let v = initial;
  const subs = new Set();
  return {
    get value() { if (current) subs.add(current); return v; },
    set value(next) { if (next === v) return; v = next; [...subs].forEach(run => run()); }
  };
}

function effect(fn) {
  const run = () => { const prev = current; current = run; try { fn(); } finally { current = prev; } };
  run();
}

const a = signal(1), b = signal(2);
effect(() => console.log('sum', a.value + b.value));
a.value = 5;   // logs sum 7
b.value = 2;   // same value: nothing`,
      tests: `
        test('re-runs on change', () => { const s = signal(1); const seen = []; effect(() => seen.push(s.value)); s.value = 2; s.value = 3; assertEqual(seen, [1, 2, 3]); });
        test('same value ignored', () => { const s = signal(1); let n = 0; effect(() => { s.value; n++; }); s.value = 1; assertEqual(n, 1); });
        test('only dependents run', () => { const x = signal(0), y = signal(0); let nx = 0, ny = 0; effect(() => { x.value; nx++; }); effect(() => { y.value; ny++; }); x.value = 1; assertEqual([nx, ny], [2, 1]); });
        test('reads outside effects do not track', () => { const s = signal(1); s.value; s.value = 2; assertEqual(s.value, 2); });
      `,
      hint: 'effect sets a global "current" while fn runs; the getter adds current to its subscriber set.'
    }
  ],
  quiz: [
    { q: 'React decides an element must be fully replaced when:', options: ['Its type changes (e.g. div to section)', 'Any prop changes', 'Its text changes'], answer: 0, explain: 'Different type, new subtree.' },
    { q: 'Why is the array index a bad key for a filterable list?', options: ['Items shift positions, so DOM and state attach to the wrong item', 'Indexes are numbers', 'React forbids it'], answer: 0, explain: 'Use stable ids.' },
    { q: 'How does a signal know which effects to re-run?', options: ['Effects register themselves when they read it', 'It re-runs everything', 'The compiler lists them in a config file'], answer: 0, explain: 'Automatic dependency tracking.' },
    { q: 'Which framework has no virtual DOM and runs components once?', options: ['Solid', 'React', 'Preact'], answer: 0, explain: 'Signals update the DOM directly.' },
    { q: 'In React, items.push(x) followed by setItems(items) often fails to update because:', options: ['The array reference is unchanged', 'push is async', 'setItems needs a number'], answer: 0, explain: 'Create a new array.' }
  ],
  project: {
    id: 'render-project', title: 'Explain a laggy list',
    kind: 'decision',
    instructions: '<p>A React table of 2,000 orders lags when typing in its filter box. Each row has an editable note field; after deleting a row, notes sometimes appear on the wrong order. Profiling shows every row re-rendering on each keystroke. Write your diagnosis and fixes.</p>',
    prompts: [{ label: 'Diagnosis.', rows: 4 }, { label: 'Fixes, in order.', rows: 4 }],
    checklist: ['Index keys cause notes to jump rows.', 'Filter state high up re-renders all rows.', 'Use order.id as key.', 'Memoise rows or let the React Compiler do it; keep row props stable.', 'Virtualise the list (render only visible rows) and/or defer the filter (useDeferredValue).'],
    model: '<p>Diagnosis: rows use <code>key={index}</code>, so after a delete React reuses row DOM and the uncontrolled note inputs stay at the same positions. Every keystroke updates the filter state in the table component and recreates the row elements and inline callbacks, so all 2,000 rows re-render. Fixes: 1) <code>key={order.id}</code>. 2) Wrap rows in <code>memo</code> (or enable the React Compiler) with stable callbacks. 3) <code>useDeferredValue(filter)</code> so typing stays responsive. 4) Virtualise with TanStack Virtual so only ~30 rows exist in the DOM.</p>',
    hint: 'Two separate bugs: identity (keys) and amount of work (re-renders).'
  }
});

window.LESSONS.push({
  id: 'lifecycle',
  title: 'The component lifecycle: mount, update, unmount',
  summary: 'What happens when a component appears, re-renders and disappears, where side effects belong, and why forgetting cleanup leaks timers, listeners and requests.',
  sections: [
    { heading: 'The problem', html: `<p>A chat widget subscribes to a WebSocket and starts a timer that shows "typing...". The user opens and closes the widget ten times. Now there are ten open sockets, ten timers, and messages arrive ten times. Components come and go; anything they start outside the framework must be stopped when they go.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Mount</b>: the component runs for the first time and its DOM is inserted. Good moment to fetch data, subscribe, start timers, focus an input, measure the DOM.</li><li><b>Update</b>: props or state changed, so it renders again and the DOM is patched. Effects that depend on changed values re-run.</li><li><b>Unmount</b>: it is removed. Every subscription, timer and listener it started must be <b>cleaned up</b>.</li><li>Rendering itself must be pure; side effects go in lifecycle hooks: React <code>useEffect</code> (with a cleanup function it returns), Vue <code>onMounted</code>/<code>onUnmounted</code>, Angular <code>ngOnInit</code>/<code>ngOnDestroy</code> or <code>DestroyRef</code>, Svelte <code>$effect</code>/<code>onMount</code>.</li></ul><p>Follow one component through its whole life in the workflow, step by step.</p>` },
    { heading: 'Under the hood', html: `<p>A framework renders in phases: first it calls components to compute the new tree (render phase, may be repeated or thrown away), then it applies DOM changes (commit phase), then it runs effects. React runs <code>useLayoutEffect</code> after DOM changes but before the browser paints, and <code>useEffect</code> after paint. When an effect re-runs because a dependency changed, React first runs the <i>previous</i> cleanup, then the new effect. In development, React's Strict Mode mounts, unmounts and re-mounts every component once to expose missing cleanups.</p>` },
    { heading: 'Worked example', html: `<pre><code>// React
function Clock({ zone }) {
  const [now, setNow] = useState(() =&gt; new Date());
  useEffect(() =&gt; {
    const id = setInterval(() =&gt; setNow(new Date()), 1000);
    return () =&gt; clearInterval(id);          // cleanup on unmount (and before re-run)
  }, []);                                    // [] = only on mount
  return &lt;time&gt;{now.toLocaleTimeString('en-GB', { timeZone: zone })}&lt;/time&gt;;
}

// Vue
const now = ref(new Date());
let id;
onMounted(() =&gt; { id = setInterval(() =&gt; now.value = new Date(), 1000); });
onUnmounted(() =&gt; clearInterval(id));

// Angular
export class ClockComponent {
  now = signal(new Date());
  constructor() {
    const id = setInterval(() =&gt; this.now.set(new Date()), 1000);
    inject(DestroyRef).onDestroy(() =&gt; clearInterval(id));
  }
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Effects are also where you sync with non-framework code: chart libraries (Chart.js), maps (Leaflet), editors, video players. You create the instance on mount, update it when props change and destroy it on unmount. Fetching data in effects is common but tricky (races, caching); libraries like TanStack Query and framework loaders (Next.js, Nuxt, Angular resolvers) handle it for you, as later chapters show.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>No cleanup: timers, sockets and <code>window</code> listeners pile up.</li><li>Side effects during render (fetching or subscribing in the component body).</li><li>A React effect with missing dependencies that keeps reading stale values.</li><li>Setting state after unmount when a slow request returns (ignore it with an <code>AbortController</code> or a flag).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Every effect that starts something returns or registers a cleanup.</li><li>Keep render pure; use effects only to sync with the outside world.</li><li>Abort fetches on unmount or when inputs change.</li><li>Leave Strict Mode on in development to catch missing cleanups.</li></ol>` }
  ],
  recap: [
    'Mount, update, unmount: the three phases of a component\'s life.',
    'Render stays pure; side effects go in lifecycle hooks.',
    'Whatever an effect starts, its cleanup must stop.',
    'React runs the previous cleanup before re-running an effect.',
    'Strict Mode double-mounts in development to reveal leaks.'
  ],
  exercises: [
    {
      id: 'life-order', title: 'Simulate effects and cleanups',
      instructions: '<p>Write <code>createEffectHost()</code> returning <code>{ mount(effect, deps), update(deps), unmount() }</code>. <code>effect</code> is a function that may return a cleanup. Rules (like React\'s <code>useEffect</code>):</p><ul><li><code>mount</code> runs the effect.</li><li><code>update(deps)</code> re-runs it only if any dep changed (compare by <code>===</code> position by position); before re-running, call the previous cleanup.</li><li><code>unmount</code> calls the last cleanup.</li></ul>',
      starter: `function createEffectHost() {

}

const log = [];
const host = createEffectHost();
host.mount(() => { log.push('subscribe'); return () => log.push('unsubscribe'); }, ['room1']);
host.update(['room1']);
host.update(['room2']);
host.unmount();
console.log(log);   // subscribe, unsubscribe, subscribe, unsubscribe`,
      solution: `function createEffectHost() {
  let effect, deps, cleanup;
  const run = () => { const c = effect(); cleanup = typeof c === 'function' ? c : null; };
  return {
    mount(fn, d) { effect = fn; deps = d; run(); },
    update(d) {
      const changed = !deps || d.length !== deps.length || d.some((v, i) => v !== deps[i]);
      deps = d;
      if (!changed) return;
      if (cleanup) cleanup();
      run();
    },
    unmount() { if (cleanup) cleanup(); cleanup = null; }
  };
}

const log = [];
const host = createEffectHost();
host.mount(() => { log.push('subscribe'); return () => log.push('unsubscribe'); }, ['room1']);
host.update(['room1']);
host.update(['room2']);
host.unmount();
console.log(log);   // subscribe, unsubscribe, subscribe, unsubscribe`,
      tests: `
        test('room switch', () => { const log = []; const h = createEffectHost(); h.mount(() => { log.push('sub'); return () => log.push('unsub'); }, ['r1']); h.update(['r1']); h.update(['r2']); h.unmount(); assertEqual(log, ['sub', 'unsub', 'sub', 'unsub']); });
        test('no cleanup returned', () => { let n = 0; const h = createEffectHost(); h.mount(() => { n++; }, [1]); h.update([2]); h.unmount(); assertEqual(n, 2); });
        test('unchanged deps skip', () => { let n = 0; const h = createEffectHost(); h.mount(() => { n++; }, ['a', 1]); h.update(['a', 1]); h.update(['a', 1]); assertEqual(n, 1); });
      `,
      hint: 'Remember the last deps and cleanup in closure variables.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'life-leak', title: 'Messages arrive three times',
      instructions: '<p>After opening and closing a chat panel three times, each message appears three times. The panel\'s React code: <code>useEffect(() =&gt; { socket.on(\'message\', add); }, []);</code> What is the fix?</p>',
      options: [
        { text: 'Return a cleanup: () => socket.off(\'message\', add)', why: 'Each mount adds a listener; without removing it on unmount, they pile up.' },
        { text: 'Add socket to the dependency array', why: 'That changes when it re-runs, but still never removes old listeners.' },
        { text: 'Move socket.on into the component body', why: 'That would subscribe on every render: far worse.' },
        { text: 'Turn off Strict Mode', why: 'Strict Mode only exposed the bug; production still leaks after real re-mounts.' }
      ],
      answer: 0,
      hint: 'What does the effect start, and what stops it?'
    }
  ],
  quiz: [
    { q: 'Where should a component subscribe to a WebSocket?', options: ['In an effect/mount hook, with a cleanup', 'In the render function', 'In CSS'], answer: 0, explain: 'Side effects outside render.' },
    { q: 'When a React effect\'s dependency changes, React first:', options: ['Runs the previous cleanup', 'Unmounts the component', 'Reloads the page'], answer: 0, explain: 'Then runs the new effect.' },
    { q: 'Why does Strict Mode mount components twice in development?', options: ['To reveal missing cleanups and impure renders', 'To make apps faster', 'To test the network'], answer: 0, explain: 'Production mounts once.' },
    { q: 'Angular\'s equivalent of an unmount cleanup is:', options: ['ngOnDestroy or DestroyRef.onDestroy', 'ngOnInit', 'ngAfterViewInit'], answer: 0, explain: 'Both run when the component is destroyed.' },
    { q: 'A slow fetch returns after the user left the page. Best handling?', options: ['Abort it with an AbortController in cleanup', 'Ignore errors globally', 'Retry it'], answer: 0, explain: 'No setState after unmount.' }
  ],
  project: {
    id: 'life-project', title: 'Wrap a chart library in a component',
    kind: 'decision',
    instructions: '<p>You must use a non-framework chart library (<code>new Chart(canvas, config)</code>, <code>chart.update()</code>, <code>chart.destroy()</code>) inside a component that receives <code>data</code> as a prop that changes every few seconds. Describe the lifecycle code for React or Vue.</p>',
    prompts: [{ label: 'Mount, update and unmount steps.', rows: 5 }, { label: 'Pitfalls you guard against.', rows: 3 }],
    checklist: ['Create the chart once on mount using a ref to the canvas.', 'On data change, update the existing chart, do not recreate it.', 'Destroy the chart on unmount.', 'Handles Strict Mode double mount.', 'Avoids recreating on every render.'],
    model: '<p>React: <code>const canvas = useRef()</code>, <code>const chart = useRef()</code>. Effect 1 (deps <code>[]</code>): <code>chart.current = new Chart(canvas.current, cfg)</code>; cleanup <code>chart.current.destroy()</code>. Effect 2 (deps <code>[data]</code>): <code>chart.current.data = data; chart.current.update()</code>. Strict Mode: the cleanup destroys the first instance, the re-mount creates a fresh one, so no duplicates. Vue: same with <code>onMounted</code>, <code>watch(() =&gt; props.data, ...)</code> and <code>onBeforeUnmount</code>.</p>',
    hint: 'Create once, update often, destroy once.'
  }
});

window.LESSONS.push({
  id: 'sidebyside',
  title: 'One small app in plain JS, React, Vue, Angular and Svelte',
  summary: 'The same counter-and-list app written five ways, so you can see that the ideas (state, templates, events, components) are shared and only the syntax differs. Then write it in real React and real Vue.',
  sections: [
    { heading: 'The problem', html: `<p>Job ads ask for React, the team next door uses Angular, and a tutorial you like is in Vue. They look like three different worlds. They are not: every modern framework has state, a template or JSX describing the UI, event bindings, derived values, lists, conditionals and components. Learn to map one onto the other and switching becomes a matter of syntax.</p>` },
    { heading: 'How it works', html: `<table><tr><th>Idea</th><th>React</th><th>Vue</th><th>Angular</th><th>Svelte 5</th></tr><tr><td>State</td><td><code>useState</code></td><td><code>ref</code></td><td><code>signal</code></td><td><code>$state</code></td></tr><tr><td>Derived</td><td>compute in render</td><td><code>computed</code></td><td><code>computed</code></td><td><code>$derived</code></td></tr><tr><td>Event</td><td><code>onClick={f}</code></td><td><code>@click="f"</code></td><td><code>(click)="f()"</code></td><td><code>onclick={f}</code></td></tr><tr><td>Show value</td><td><code>{x}</code></td><td><code>{{ x }}</code></td><td><code>{{ x() }}</code></td><td><code>{x}</code></td></tr><tr><td>List</td><td><code>.map()</code></td><td><code>v-for</code></td><td><code>@for</code></td><td><code>{#each}</code></td></tr><tr><td>Condition</td><td><code>&amp;&amp;</code> / ternary</td><td><code>v-if</code></td><td><code>@if</code></td><td><code>{#if}</code></td></tr><tr><td>Two-way input</td><td><code>value</code> + <code>onChange</code></td><td><code>v-model</code></td><td><code>[(ngModel)]</code> / forms</td><td><code>bind:value</code></td></tr></table><p>Switch between the five versions in the widget. The React and Vue tabs run the real libraries.</p>` },
    { heading: 'Under the hood', html: `<p>The differences that matter are in how updates are found. React re-runs the component function on each state change and diffs. Vue runs the template's render function only for components whose reactive dependencies changed. Angular compiles templates to update instructions and, with signals, marks only components that read a changed signal. Svelte compiles each <code>.svelte</code> file to JavaScript that updates exactly the bound nodes. Plain JS does whatever you write by hand. Bundle size follows: Svelte and Solid ship a few KB of runtime, Vue and React tens of KB, Angular more (but brings router, forms, HTTP and DI).</p>` },
    { heading: 'Worked example', html: `<pre><code>// React
function Counter() {
  const [count, setCount] = useState(0);
  return &lt;button onClick={() =&gt; setCount(count + 1)}&gt;Clicked {count} times&lt;/button&gt;;
}

&lt;!-- Vue (single-file component) --&gt;
&lt;script setup&gt;
import { ref } from 'vue';
const count = ref(0);
&lt;/script&gt;
&lt;template&gt;&lt;button @click="count++"&gt;Clicked {{ count }} times&lt;/button&gt;&lt;/template&gt;

// Angular
@Component({ selector: 'app-counter', template: \`&lt;button (click)="inc()"&gt;Clicked {{ count() }} times&lt;/button&gt;\` })
export class Counter { count = signal(0); inc() { this.count.update(c =&gt; c + 1); } }

&lt;!-- Svelte 5 --&gt;
&lt;script&gt; let count = $state(0); &lt;/script&gt;
&lt;button onclick={() =&gt; count++}&gt;Clicked {count} times&lt;/button&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>Each framework has an official starter: <code>npm create vite@latest</code> (React, Vue, Svelte, Preact, Solid, Lit templates), <code>npm create vue@latest</code>, <code>ng new</code> (Angular CLI), <code>npx sv create</code> (SvelteKit), <code>npx create-next-app</code>, <code>npx nuxi init</code>. All use Vite or a similar dev server, so the toolchain from Part 1 applies everywhere. Next.js and Nuxt (Chapter 15) build on React and Vue.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Choosing a framework by benchmark charts instead of team skills, ecosystem and hiring.</li><li>Writing React-style code in Vue (copying arrays when mutation is fine) or Vue-style code in React (mutating state).</li><li>Forgetting the parentheses on Angular signals in templates: <code>{{ count }}</code> shows the function, <code>{{ count() }}</code> the value.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Map new syntax onto the shared ideas: state, derived, events, lists, conditions, components.</li><li>Follow each framework's own idioms rather than translating literally.</li><li>Read the official tutorial: all four have excellent interactive ones.</li></ol>` }
  ],
  recap: [
    'All frameworks share state, derived values, events, lists, conditions and components.',
    'React re-runs and diffs; Vue and Angular track dependencies; Svelte compiles.',
    'Angular signals are read by calling them: count().',
    'Vue mutates reactive state; React replaces it.',
    'Starters (Vite, Angular CLI, SvelteKit) share the Part 1 toolchain.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'side-react', title: 'A real React counter',
      instructions: '<p>This runs the real React library. Finish <code>Counter</code>: keep a <code>count</code> with <code>useState(0)</code>; the button text is <code>Clicked N times</code> and clicking adds one. Show a <code>&lt;p className="many"&gt;That is a lot!&lt;/p&gt;</code> once the count reaches 3. The last line mounts the component into the page.</p>',
      html: '<div id="root"></div>',
      starter: `import { useState } from 'react';

function Counter() {
  return <button>Clicked 0 times</button>;
}

mount(<Counter />);`,
      solution: `import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <>
      <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>
      {count >= 3 && <p className="many">That is a lot!</p>}
    </>
  );
}

mount(<Counter />);`,
      tests: `
        const b = doc.querySelector('button');
        test('starts at 0', () => assertEqual(b.textContent, 'Clicked 0 times'));
        test('click adds one', () => { click(b); assertEqual(b.textContent, 'Clicked 1 times'); });
        test('message at 3', () => { assert(!doc.querySelector('.many'), 'No message yet at 1.'); click(b); click(b); assertEqual(b.textContent, 'Clicked 3 times'); assert(doc.querySelector('.many'), 'Show the .many paragraph at 3.'); });
      `,
      hint: 'const [count, setCount] = useState(0); onClick={() => setCount(count + 1)}; {count >= 3 && <p className="many">…</p>}'
    },
    {
      kind: 'dom', id: 'side-vue', title: 'The same counter in real Vue',
      instructions: '<p>This runs the real Vue library with its in-browser template compiler. Finish the component: a <code>count</code> ref, a button <code>Clicked {{ count }} times</code> that increments it, and <code>&lt;p class="many" v-if="count &gt;= 3"&gt;That is a lot!&lt;/p&gt;</code>. Also add a computed <code>double</code> and expose it with <code>count</code> from <code>setup</code>. The checks change <code>count</code> through the mounted app and read the result.</p>',
      html: '<div id="app"></div>',
      starter: `import { createApp, ref, computed } from 'vue';

const app = createApp({
  setup() {
    return {};
  },
  template: \`<button>Clicked 0 times</button>\`
});

window.vm = app.mount('#app');`,
      solution: `import { createApp, ref, computed } from 'vue';

const app = createApp({
  setup() {
    const count = ref(0);
    const double = computed(() => count.value * 2);
    return { count, double };
  },
  template: \`
    <button @click="count++">Clicked {{ count }} times</button>
    <p class="many" v-if="count >= 3">That is a lot!</p>\`
});

window.vm = app.mount('#app');`,
      tests: `
        test('starts at 0', () => assertEqual(doc.querySelector('button').textContent, 'Clicked 0 times'));
        test('count is reactive', () => { vm.count = 2; assertEqual(vm.double, 4); });
        test('button is wired to count', () => { const before = vm.count; doc.querySelector('button').click(); assertEqual(vm.count, before + 1); });
      `,
      hint: 'In setup: const count = ref(0); const double = computed(() => count.value * 2); return { count, double }. In the template: @click="count++".'
    }
  ],
  quiz: [
    { q: 'Vue\'s v-for corresponds to which React idiom?', options: ['array.map() in JSX', 'useEffect', 'useState'], answer: 0, explain: 'Angular: @for; Svelte: {#each}.' },
    { q: 'In an Angular template, a signal count is shown with:', options: ['{{ count() }}', '{{ count }}', '{count}'], answer: 0, explain: 'Signals are getters you call.' },
    { q: 'Which framework compiles components so the runtime is tiny?', options: ['Svelte', 'Angular 1', 'jQuery'], answer: 0, explain: 'Solid is also very small.' },
    { q: 'v-model in Vue is shorthand for:', options: ['A value binding plus an input event that updates state', 'A Vuex store', 'A router link'], answer: 0, explain: 'Two-way binding.' },
    { q: 'A command that starts a React, Vue or Svelte project on Vite:', options: ['npm create vite@latest', 'ng new', 'pip install vite'], answer: 0, explain: 'Angular uses ng new.' }
  ],
  project: {
    id: 'side-project', title: 'Translate a component',
    kind: 'decision',
    instructions: '<p>Translate this React component into Vue (script setup) and Angular (standalone, signals): a <code>TodoList</code> with an input, an Add button, a list of todos with a checkbox each, and a "N left" counter.</p>',
    prompts: [{ label: 'Vue version.', rows: 8 }, { label: 'Angular version.', rows: 8 }],
    checklist: ['State: ref / signal for todos and the new text.', 'Derived left count: computed in both.', 'v-model / [(ngModel)] or (input) for the text box.', 'v-for with :key / @for with track.', 'Checkbox toggles the todo\'s done flag.'],
    model: '<pre>&lt;!-- Vue --&gt;\n&lt;script setup&gt;\nconst text = ref(\'\'); const todos = ref([]);\nconst left = computed(() =&gt; todos.value.filter(t =&gt; !t.done).length);\nfunction add() { todos.value.push({ id: Date.now(), title: text.value, done: false }); text.value = \'\'; }\n&lt;/script&gt;\n&lt;template&gt;\n  &lt;input v-model="text"&gt;&lt;button @click="add"&gt;Add&lt;/button&gt;\n  &lt;li v-for="t in todos" :key="t.id"&gt;&lt;input type="checkbox" v-model="t.done"&gt; {{ t.title }}&lt;/li&gt;\n  &lt;p&gt;{{ left }} left&lt;/p&gt;\n&lt;/template&gt;\n\n// Angular\n@Component({ selector: \'app-todos\', imports: [FormsModule], template: `\n  &lt;input [(ngModel)]="text"&gt;&lt;button (click)="add()"&gt;Add&lt;/button&gt;\n  @for (t of todos(); track t.id) { &lt;li&gt;&lt;input type="checkbox" [checked]="t.done" (change)="toggle(t)"&gt; {{ t.title }}&lt;/li&gt; }\n  &lt;p&gt;{{ left() }} left&lt;/p&gt;` })\nexport class Todos {\n  text = \'\'; todos = signal&lt;Todo[]&gt;([]);\n  left = computed(() =&gt; this.todos().filter(t =&gt; !t.done).length);\n  add() { this.todos.update(l =&gt; [...l, { id: Date.now(), title: this.text, done: false }]); this.text = \'\'; }\n  toggle(t: Todo) { this.todos.update(l =&gt; l.map(x =&gt; x === t ? { ...x, done: !x.done } : x)); }\n}</pre>',
    hint: 'Map state, derived, events, lists and inputs one by one.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'What does UI = f(state) mean for an event handler?', options: ['It only changes state; the framework updates the screen', 'It must update every element itself', 'It re-downloads the page'], answer: 0, explain: 'Declarative UI.' },
  { q: 'Which rule lets React diff trees in linear time?', options: ['Different types are replaced and list children are matched by key', 'It compares every node with every other node', 'It only compares text'], answer: 0, explain: 'Two heuristics.' },
  { q: 'Signals know what to update because:', options: ['Readers subscribe automatically when they read', 'They poll', 'They diff the whole tree'], answer: 0, explain: 'Fine-grained reactivity.' },
  { q: 'Ten open sockets after opening a panel ten times means:', options: ['The effect has no cleanup', 'React is broken', 'Keys are missing'], answer: 0, explain: 'Clean up on unmount.' },
  { q: 'Vue\'s @click and Angular\'s (click) are both:', options: ['Event bindings', 'Two-way bindings', 'Directives for lists'], answer: 0, explain: 'React uses onClick.' }
);

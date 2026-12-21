// Frameworks, Libraries & Tools · Chapter 9 · React in depth (exercises marked "dom" run the real React 19)
window.LESSONS.push({
  id: 'react-jsx',
  title: 'React: JSX and components',
  summary: 'What JSX really is, the rules that trip people up (className, one root, curly braces, conditionals that print 0), and how a component file is organised.',
  sections: [
    { heading: 'The problem', html: `<p>You open a React codebase and see HTML in the middle of JavaScript, <code>className</code> instead of <code>class</code>, <code>{items.map(...)}</code> inside markup and a stray <code>0</code> rendered on the page. JSX looks like HTML but follows JavaScript's rules. Knowing exactly what it compiles to explains every one of those surprises.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>component</b> is a function whose name starts with a capital letter and returns JSX: <code>function Avatar({ user }) { return &lt;img src={user.photo} alt="" /&gt;; }</code>.</li><li><b>JSX</b> is syntax for <code>React.createElement</code> calls (or <code>jsx()</code> with the automatic runtime). Lowercase tags (<code>div</code>) are DOM elements; capitalised tags (<code>Avatar</code>) are components.</li><li><b>Curly braces</b> embed any JavaScript <i>expression</i>: <code>{user.name}</code>, <code>{price * qty}</code>, <code>{format(date)}</code>. Statements (<code>if</code>, <code>for</code>) are not expressions, so use ternaries, <code>&amp;&amp;</code> and <code>.map()</code>.</li><li>Attributes use DOM property names: <code>className</code>, <code>htmlFor</code>, <code>onClick</code>, <code>style={{ color: 'red' }}</code> (an object), <code>tabIndex</code>.</li><li>A component returns <b>one root</b>; use a fragment <code>&lt;&gt;...&lt;/&gt;</code> to group without an extra div.</li></ul><p>Type JSX into the widget and see the JavaScript it compiles to, live.</p>` },
    { heading: 'Under the hood', html: `<p>Babel, SWC, esbuild or TypeScript turn <code>&lt;Card title="Hi"&gt;&lt;b&gt;x&lt;/b&gt;&lt;/Card&gt;</code> into <code>jsx(Card, { title: "Hi", children: jsx("b", { children: "x" }) })</code> (automatic runtime, React 17+) or <code>React.createElement(Card, { title: "Hi" }, React.createElement("b", null, "x"))</code> (classic). Both return plain element objects. Text in braces is escaped when rendered, so <code>{userInput}</code> cannot inject HTML; <code>dangerouslySetInnerHTML</code> is the deliberate, scary-named exception. <code>false</code>, <code>null</code>, <code>undefined</code> and <code>true</code> render nothing, but <code>0</code> and <code>NaN</code> render as text, which is why <code>{items.length &amp;&amp; &lt;List /&gt;}</code> shows a 0.</p>` },
    { heading: 'Worked example', html: `<pre><code>export function OrderSummary({ order, user }) {
  const total = order.items.reduce((s, i) =&gt; s + i.price * i.qty, 0);
  return (
    &lt;section className="summary"&gt;
      &lt;h2&gt;Order #{order.id}&lt;/h2&gt;
      {user.isPro ? &lt;span className="badge"&gt;Pro&lt;/span&gt; : null}
      {order.items.length &gt; 0 &amp;&amp; (          // not just order.items.length
        &lt;ul&gt;
          {order.items.map(i =&gt; &lt;li key={i.sku}&gt;{i.qty} × {i.name}&lt;/li&gt;)}
        &lt;/ul&gt;
      )}
      &lt;p style={{ fontWeight: 700 }}&gt;Total: €{total.toFixed(2)}&lt;/p&gt;
      &lt;label htmlFor="note"&gt;Note&lt;/label&gt;&lt;textarea id="note" /&gt;
    &lt;/section&gt;
  );
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Files use <code>.jsx</code> or <code>.tsx</code>. Vite, Next.js and React Native compile JSX with SWC or esbuild. TypeScript checks JSX props against component types. ESLint's React plugins catch missing keys and misused hooks. Preact, Solid and Qwik also use JSX but compile it to different things (Solid turns it into real DOM templates plus signal bindings). React 19 lets components receive <code>ref</code> as a normal prop and render <code>&lt;title&gt;</code> and <code>&lt;meta&gt;</code> anywhere.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><code>class=</code> and <code>for=</code> instead of <code>className</code> and <code>htmlFor</code>.</li><li><code>{count &amp;&amp; ...}</code> rendering 0; use <code>count &gt; 0 &amp;&amp;</code> or a ternary.</li><li>Lowercase component names (<code>&lt;card /&gt;</code> is treated as an unknown HTML tag).</li><li>Calling a component like a function (<code>{Card(props)}</code>): hooks inside it break.</li><li>Defining a component inside another component, so it is a new type every render and loses its state.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One component per file for anything reused; name file and component the same.</li><li>Compute values above the <code>return</code>, keep JSX readable.</li><li>Extract a component when JSX gets deeply nested or repeated.</li><li>Use fragments instead of wrapper divs that break CSS layouts.</li></ol>` }
  ],
  recap: [
    'JSX compiles to createElement/jsx calls that return plain objects.',
    'Curly braces take expressions; use ternaries, && and map for logic.',
    'Use DOM property names: className, htmlFor, style objects.',
    '0 and NaN render; false, null and undefined do not.',
    'Capitalised names are components; lowercase are DOM tags.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'jsx-profile', title: 'A profile card in real React',
      instructions: '<p>Finish <code>ProfileCard</code> for <code>user = { name, pro, skills }</code>:</p><ul><li>an <code>&lt;h2&gt;</code> with the name,</li><li>a <code>&lt;span className="badge"&gt;Pro&lt;/span&gt;</code> only when <code>pro</code> is true,</li><li>a <code>&lt;ul&gt;</code> with one <code>&lt;li&gt;</code> per skill (use the skill as the key), but only when there is at least one skill, otherwise <code>&lt;p className="empty"&gt;No skills yet&lt;/p&gt;</code>.</li></ul><p>The page mounts two cards.</p>',
      html: '<div id="root"></div>',
      starter: `function ProfileCard({ user }) {
  return <article className="card"></article>;
}

mount(
  <>
    <ProfileCard user={{ name: 'Ana', pro: true, skills: ['React', 'Vite'] }} />
    <ProfileCard user={{ name: 'Ben', pro: false, skills: [] }} />
  </>
);`,
      solution: `function ProfileCard({ user }) {
  return (
    <article className="card">
      <h2>{user.name}</h2>
      {user.pro && <span className="badge">Pro</span>}
      {user.skills.length > 0 ? (
        <ul>{user.skills.map(s => <li key={s}>{s}</li>)}</ul>
      ) : (
        <p className="empty">No skills yet</p>
      )}
    </article>
  );
}

mount(
  <>
    <ProfileCard user={{ name: 'Ana', pro: true, skills: ['React', 'Vite'] }} />
    <ProfileCard user={{ name: 'Ben', pro: false, skills: [] }} />
  </>
);`,
      tests: `
        const cards = doc.querySelectorAll('.card');
        test('names', () => assertEqual([...cards].map(c => c.querySelector('h2') && c.querySelector('h2').textContent), ['Ana', 'Ben']));
        test('pro badge only for Ana', () => { assert(cards[0].querySelector('.badge'), 'Ana is pro.'); assert(!cards[1].querySelector('.badge'), 'Ben is not pro.'); });
        test('skills list', () => assertEqual([...cards[0].querySelectorAll('li')].map(l => l.textContent), ['React', 'Vite']));
        test('empty state, no stray 0', () => { assert(cards[1].querySelector('.empty'), 'Show .empty for Ben.'); assert(!/0/.test(cards[1].textContent), 'Nothing should print 0.'); });
      `,
      hint: 'Use {user.pro && ...} and a ternary on user.skills.length > 0.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'jsx-zero', title: 'Why is there a 0 on the page?',
      instructions: '<p><code>{notifications.length &amp;&amp; &lt;Bell count={notifications.length} /&gt;}</code> shows a lonely <b>0</b> when there are no notifications. Why?</p>',
      options: [
        { text: '0 && x evaluates to 0, and React renders the number 0 as text', why: 'false, null and undefined render nothing, but numbers do.' },
        { text: 'React renders every falsy value as text', why: 'No: false, null, undefined and empty strings render nothing.' },
        { text: 'Bell renders 0 when count is 0', why: 'Bell is never called when length is 0.' },
        { text: 'JSX converts && to a string', why: 'JSX does not touch && at all; it is plain JavaScript.' }
      ],
      answer: 0,
      hint: 'What does 0 && anything evaluate to?'
    }
  ],
  quiz: [
    { q: 'What does <Card title="x" /> compile to?', options: ['A createElement/jsx call returning an object', 'A DOM node', 'An HTML string'], answer: 0, explain: 'Elements are plain objects.' },
    { q: 'Which is valid inside JSX curly braces?', options: ['An expression like a ternary', 'An if statement', 'A for loop'], answer: 0, explain: 'Statements are not expressions.' },
    { q: 'Why must components start with a capital letter?', options: ['Lowercase tags are treated as DOM elements', 'Style rule only', 'For TypeScript'], answer: 0, explain: '<card> would be an HTML tag.' },
    { q: 'How do you group siblings without an extra div?', options: ['A fragment <>...</>', 'An array only', 'A <span>'], answer: 0, explain: 'Fragments add no DOM.' },
    { q: 'Is {userInput} safe from HTML injection?', options: ['Yes, React escapes text', 'No, it is inserted as HTML', 'Only in production'], answer: 0, explain: 'dangerouslySetInnerHTML is the exception.' }
  ],
  project: {
    id: 'jsx-project', title: 'Review a JSX pull request',
    kind: 'decision',
    instructions: '<p>Review this component and list every problem with a fix: <code>function orderRow(props) { return &lt;tr class="row"&gt;{props.items.length &amp;&amp; props.items.map(i =&gt; &lt;td&gt;{i.name}&lt;/td&gt;)}&lt;label for="q"&gt;Qty&lt;/label&gt;&lt;/tr&gt; }</code>, used as <code>{orderRow(data)}</code>.</p>',
    prompts: [{ label: 'Problems and fixes.', rows: 6 }],
    checklist: ['Lowercase component name and calling it as a function.', 'class → className, for → htmlFor.', 'length && can render 0.', 'Missing key on mapped cells.', 'label inside tr is invalid table markup.'],
    model: '<p>1) Rename to <code>OrderRow</code> and render <code>&lt;OrderRow items={...} /&gt;</code>, not <code>orderRow(data)</code> (hooks and identity break otherwise). 2) <code>className</code>, <code>htmlFor</code>. 3) <code>items.length &gt; 0 &amp;&amp;</code> or just map (an empty array renders nothing). 4) <code>key={i.id}</code>. 5) A <code>label</code> cannot sit directly in a <code>tr</code>; put it in a <code>td</code>. Destructure props for readability: <code>function OrderRow({ items })</code>.</p>',
    hint: 'Naming, attribute names, falsy rendering, keys, valid HTML.'
  }
});

window.LESSONS.push({
  id: 'react-props',
  title: 'React: props, children and composition',
  summary: 'Passing data and callbacks into components, default values, children, read-only props, typing props with TypeScript, and lifting state up.',
  sections: [
    { heading: 'The problem', html: `<p>Two sibling components must agree: a filter panel and a results list. The filter panel holds the selected category, but the list needs it too. And a reusable <code>Modal</code> must wrap any content without knowing what it is. Props and composition answer both.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Props</b> are the component's arguments, one object: <code>function Price({ amount, currency = 'EUR' })</code>. Default values come from destructuring.</li><li>Props are <b>read-only</b>: a component never assigns to them.</li><li>Pass <b>callbacks</b> to let children report events: <code>&lt;SearchBox onSearch={setQuery} /&gt;</code>.</li><li><b>children</b> is whatever you put between the tags: <code>&lt;Modal&gt;&lt;Form /&gt;&lt;/Modal&gt;</code>. Other props can hold elements too (<code>footer={&lt;Buttons /&gt;}</code>), a pattern often called slots.</li><li><b>Lifting state up</b>: when siblings need the same data, move the state to their nearest common parent and pass it down.</li></ul><p>Step through the workflow to watch a value lifted into a parent and shared by two siblings.</p>` },
    { heading: 'Under the hood', html: `<p>A parent re-render creates new element objects for its children with fresh props objects, and React calls those children again (unless they are memoised and every prop is unchanged by <code>Object.is</code>). Callbacks defined inline are new functions each render, which matters only for memoised children (lesson 7). TypeScript describes props with an interface, so passing a wrong prop is a compile error; <code>React.ComponentProps&lt;'button'&gt;</code> lets a wrapper accept every native button prop and spread them.</p>` },
    { heading: 'Worked example', html: `<pre><code>type ButtonProps = React.ComponentProps&lt;'button'&gt; &amp; { variant?: 'primary' | 'ghost' };

export function Button({ variant = 'primary', className = '', ...rest }: ButtonProps) {
  return &lt;button className={\`btn btn-\${variant} \${className}\`} {...rest} /&gt;;
}

function Modal({ title, children, footer }: { title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (&lt;div role="dialog" aria-label={title}&gt;&lt;h2&gt;{title}&lt;/h2&gt;{children}&lt;footer&gt;{footer}&lt;/footer&gt;&lt;/div&gt;);
}

function Shop() {
  const [category, setCategory] = useState('all');          // lifted to the common parent
  return (&lt;&gt;
    &lt;Filters value={category} onChange={setCategory} /&gt;
    &lt;Results category={category} /&gt;
  &lt;/&gt;);
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Design systems (MUI, Chakra, shadcn/ui, Radix) are mostly careful prop design: variants, sizes, <code>asChild</code> composition, spreading native props, forwarding refs. Storybook "controls" are generated from component prop types. React DevTools shows each component's props live. In Vue the same ideas are <code>defineProps</code>, <code>defineEmits</code> and slots; in Angular, <code>input()</code>, <code>output()</code> and content projection.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Mutating props (<code>props.items.push(...)</code>).</li><li>Copying a prop into state "to edit it" and then ignoring later prop changes.</li><li>Ten boolean props instead of a <code>variant</code> union or composition.</li><li>Passing whole objects when the child needs two fields, making it re-render on unrelated changes.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Destructure props with defaults in the signature.</li><li>Lift state to the closest common parent, no higher.</li><li>Name callback props <code>onSomething</code>.</li><li>Type props; spread native props in low-level components.</li></ol>` }
  ],
  recap: [
    'Props are a read-only argument object; defaults come from destructuring.',
    'Callbacks let children report events up.',
    'children (and element props) enable composition.',
    'Lift shared state to the nearest common parent.',
    'Type props; spread native props for wrappers.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'props-lift', title: 'Lift state up to share it',
      instructions: '<p><code>Filters</code> shows category buttons; <code>Results</code> lists products. They must agree. Lift the selected <code>category</code> into <code>Shop</code> (start with <code>\'all\'</code>), pass <code>value</code> and <code>onChange</code> to <code>Filters</code> and <code>category</code> to <code>Results</code>. The selected button gets <code>className="on"</code>; <code>Results</code> shows every product for <code>\'all\'</code>, otherwise only that category.</p>',
      html: '<div id="root"></div>',
      starter: `import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Mug', cat: 'kitchen' },
  { id: 2, name: 'Lamp', cat: 'home' },
  { id: 3, name: 'Kettle', cat: 'kitchen' }
];

function Filters({ value, onChange }) {
  return (
    <div className="filters">
      {['all', 'kitchen', 'home'].map(c => (
        <button key={c}>{c}</button>
      ))}
    </div>
  );
}

function Results({ category }) {
  return <ul>{PRODUCTS.map(p => <li key={p.id}>{p.name}</li>)}</ul>;
}

function Shop() {
  return (
    <>
      <Filters />
      <Results />
    </>
  );
}

mount(<Shop />);`,
      solution: `import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Mug', cat: 'kitchen' },
  { id: 2, name: 'Lamp', cat: 'home' },
  { id: 3, name: 'Kettle', cat: 'kitchen' }
];

function Filters({ value, onChange }) {
  return (
    <div className="filters">
      {['all', 'kitchen', 'home'].map(c => (
        <button key={c} className={c === value ? 'on' : ''} onClick={() => onChange(c)}>{c}</button>
      ))}
    </div>
  );
}

function Results({ category }) {
  const shown = category === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === category);
  return <ul>{shown.map(p => <li key={p.id}>{p.name}</li>)}</ul>;
}

function Shop() {
  const [category, setCategory] = useState('all');
  return (
    <>
      <Filters value={category} onChange={setCategory} />
      <Results category={category} />
    </>
  );
}

mount(<Shop />);`,
      tests: `
        const names = () => [...doc.querySelectorAll('li')].map(l => l.textContent);
        const btn = t => [...doc.querySelectorAll('.filters button')].find(b => b.textContent === t);
        test('all at first', () => { assertEqual(names(), ['Mug', 'Lamp', 'Kettle']); assertEqual(btn('all').className, 'on'); });
        test('kitchen filter', () => { click(btn('kitchen')); assertEqual(names(), ['Mug', 'Kettle']); assertEqual(btn('kitchen').className, 'on'); assertEqual(btn('all').className, ''); });
        test('home filter', () => { click(btn('home')); assertEqual(names(), ['Lamp']); });
      `,
      hint: 'const [category, setCategory] = useState(\'all\') in Shop; onClick={() => onChange(c)} in Filters.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'props-or-state', title: 'Prop or state?',
      instructions: '<p>For a <code>TodoItem</code> component inside a <code>TodoList</code> that owns the list, which values are props and which are TodoItem\'s own state?</p>',
      buckets: ['Prop (from the parent)', 'Own state'],
      items: [
        { text: 'The to-do\'s title and done flag', bucket: 'Prop (from the parent)', why: 'The list owns the data.' },
        { text: 'onToggle and onDelete callbacks', bucket: 'Prop (from the parent)', why: 'Events go up to the owner.' },
        { text: 'Whether the item is in "edit title" mode', bucket: 'Own state', why: 'Only this item cares, and it is UI-only.' },
        { text: 'The draft text while editing, before saving', bucket: 'Own state', why: 'Local until the user saves; then it goes up via a callback.' }
      ],
      hint: 'Who else needs to know about it?'
    }
  ],
  quiz: [
    { q: 'How do you give a prop a default value?', options: ['Destructure with a default: ({ size = "md" })', 'Assign to props.size inside', 'Use a global'], answer: 0, explain: 'defaultProps is legacy.' },
    { q: 'Two siblings need the same value. Where should the state live?', options: ['In their nearest common parent', 'In both, kept in sync with effects', 'In the DOM'], answer: 0, explain: 'Lifting state up.' },
    { q: 'What is props.children?', options: ['Whatever is nested between the component\'s tags', 'The component\'s child components list from the DOM', 'Only strings'], answer: 0, explain: 'Composition.' },
    { q: 'Why copy-prop-to-state is risky:', options: ['Later prop changes are ignored', 'It is slower', 'It is a syntax error'], answer: 0, explain: 'Two sources of truth.' },
    { q: 'React.ComponentProps<"button"> is used to:', options: ['Accept all native button props in a wrapper', 'Create a button', 'Style a button'], answer: 0, explain: 'Then spread ...rest.' }
  ],
  project: {
    id: 'props-project', title: 'Design a Button and Dialog API',
    kind: 'decision',
    instructions: '<p>Your team keeps adding props to a <code>Button</code> (<code>isRed</code>, <code>isBig</code>, <code>hasIcon</code>, <code>iconLeft</code>, <code>loading</code>, <code>isLink</code>...) and to a <code>Dialog</code> (<code>title</code>, <code>body</code>, <code>okText</code>, <code>cancelText</code>, <code>showCancel</code>, <code>bodyHtml</code>). Redesign both APIs.</p>',
    prompts: [{ label: 'New Button props.', rows: 4 }, { label: 'New Dialog composition.', rows: 4 }],
    checklist: ['variant and size unions instead of booleans.', 'Spread native button props; asChild or a Link variant for links.', 'Icons as children or an icon prop that takes an element.', 'Dialog uses children plus title and footer slots.', 'No raw HTML string props.'],
    model: '<p>Button: <code>variant: \'primary\' | \'danger\' | \'ghost\'</code>, <code>size: \'sm\' | \'md\' | \'lg\'</code>, <code>loading?: boolean</code>, plus all native button props spread. Icons go in children (<code>&lt;Button&gt;&lt;Icon /&gt;Save&lt;/Button&gt;</code>). Links: <code>&lt;Button asChild&gt;&lt;a href&gt;</code>. Dialog: <code>&lt;Dialog open onClose title="Delete?"&gt;{content}&lt;Dialog.Footer&gt;&lt;Button&gt;…&lt;/Button&gt;&lt;/Dialog.Footer&gt;&lt;/Dialog&gt;</code>; content is JSX, never an HTML string.</p>',
    hint: 'Unions and composition beat boolean explosions.'
  }
});

window.LESSONS.push({
  id: 'react-state',
  title: 'React: state, events and re-rendering',
  summary: 'useState, state as a snapshot, updater functions, batching, updating objects and arrays immutably, and handling events.',
  sections: [
    { heading: 'The problem', html: `<p>A "+3" button calls <code>setCount(count + 1)</code> three times and only adds one. A form updates <code>user.address.city</code> and the screen does not change. Both bugs come from not knowing what <code>useState</code> actually gives you: a snapshot.</p>` },
    { heading: 'How it works', html: `<ul><li><code>const [value, setValue] = useState(initial)</code> gives the current value for <i>this render</i> and a setter.</li><li>Calling the setter <b>schedules</b> a re-render; it does not change the variable you already have. Inside one event handler, <code>count</code> stays the same value: state is a <b>snapshot</b>.</li><li>When the next value depends on the previous one, pass an <b>updater function</b>: <code>setCount(c =&gt; c + 1)</code>. React queues them and applies them in order.</li><li>React <b>batches</b> all setter calls in one event into a single re-render.</li><li>Treat objects and arrays as <b>immutable</b>: create new ones (<code>{ ...user, name }</code>, <code>[...items, x]</code>, <code>items.filter(...)</code>, <code>items.map(...)</code>).</li><li>Event props take functions: <code>onClick={handleClick}</code> or <code>onClick={() =&gt; remove(id)}</code>, never <code>onClick={remove(id)}</code>.</li></ul><p>The widget runs both versions of "+3" and shows the queue React builds.</p>` },
    { heading: 'Under the hood', html: `<p>React stores each component's state in a list on its fiber (its internal node), in call order; that is why hooks must be called in the same order every render (never inside <code>if</code> or loops). A setter pushes an update onto that hook's queue and schedules the component. On the next render, <code>useState</code> processes the queue: a plain value replaces the state, an updater function receives the result so far. If the final value is <code>Object.is</code>-equal to the old one, React can skip re-rendering children.</p>` },
    { heading: 'Worked example', html: `<pre><code>function Cart() {
  const [items, setItems] = useState([]);
  const [user, setUser] = useState({ name: 'Ana', address: { city: 'Oslo' } });

  const add = (p) =&gt; setItems(prev =&gt; [...prev, { ...p, qty: 1 }]);
  const inc = (id) =&gt; setItems(prev =&gt; prev.map(i =&gt; i.id === id ? { ...i, qty: i.qty + 1 } : i));
  const remove = (id) =&gt; setItems(prev =&gt; prev.filter(i =&gt; i.id !== id));
  const moveTo = (city) =&gt; setUser(u =&gt; ({ ...u, address: { ...u.address, city } }));

  function addThree() {
    setItems(prev =&gt; [...prev, a]);   // queued
    setItems(prev =&gt; [...prev, b]);   // sees a
    setItems(prev =&gt; [...prev, c]);   // sees a, b → one re-render
  }
  // ...
}</code></pre>` },
    { heading: 'In real tools', html: `<p>For complex state, <code>useReducer</code> moves update logic into a pure function (lesson 8). Immer (<code>useImmer</code>, Redux Toolkit) lets you write mutating code that produces new objects. Form libraries keep input state for you. React DevTools shows each hook's state and highlights re-renders. Vue and Svelte let you mutate reactive state directly, because their reactivity tracks property writes instead of comparing references.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><code>setCount(count + 1)</code> repeated, expecting it to add more than one.</li><li>Logging state right after setting it and seeing the old value.</li><li>Mutating (<code>items.push</code>, <code>user.name = </code>) then setting the same object.</li><li><code>onClick={handle()}</code> calling the handler during render.</li><li>Duplicating state that can be derived.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use updater functions whenever the new state depends on the old.</li><li>Keep state minimal and flat; derive the rest during render.</li><li>Group related values that always change together in one object or a reducer.</li><li>Use map/filter/spread (or Immer) for updates.</li></ol>` }
  ],
  recap: [
    'State is a snapshot for each render; setters schedule a re-render.',
    'Updater functions apply queued updates in order.',
    'React batches updates in one event into one render.',
    'Create new objects and arrays instead of mutating.',
    'Hooks must be called in the same order every render.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'state-plus3', title: 'Fix the +3 button',
      instructions: '<p>The <b>+3</b> button only adds 1. Fix it with updater functions, keeping three separate setter calls. Then make <b>Reset</b> set the count to 0, and add a <b>−1</b> button (<code>className="dec"</code>) that never goes below 0.</p>',
      html: '<div id="root"></div>',
      starter: `import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  function addThree() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }
  return (
    <div>
      <output>{count}</output>
      <button className="add3" onClick={addThree}>+3</button>
      <button className="reset">Reset</button>
    </div>
  );
}

mount(<Counter />);`,
      solution: `import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  function addThree() {
    setCount(c => c + 1);
    setCount(c => c + 1);
    setCount(c => c + 1);
  }
  return (
    <div>
      <output>{count}</output>
      <button className="add3" onClick={addThree}>+3</button>
      <button className="dec" onClick={() => setCount(c => Math.max(0, c - 1))}>−1</button>
      <button className="reset" onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}

mount(<Counter />);`,
      tests: `
        const out = () => doc.querySelector('output').textContent;
        test('+3 adds three', () => { click(doc.querySelector('.add3')); assertEqual(out(), '3'); });
        test('-1 works', () => { click(doc.querySelector('.dec')); assertEqual(out(), '2'); });
        test('reset', () => { click(doc.querySelector('.reset')); assertEqual(out(), '0'); });
        test('never below 0', () => { click(doc.querySelector('.dec')); assertEqual(out(), '0'); });
      `,
      hint: 'setCount(c => c + 1) three times; Math.max(0, c - 1) for −1.'
    },
    {
      id: 'state-immutable', title: 'Immutable updates',
      instructions: '<p>Write three pure functions that return new state without changing the input: <code>toggleDone(todos, id)</code> flips <code>done</code> on one todo, <code>rename(todos, id, title)</code> changes one title, and <code>moveCity(user, city)</code> returns a user with <code>user.address.city</code> changed. Unchanged todos must be the <i>same</i> objects (so memoised rows skip re-rendering).</p>',
      starter: `function toggleDone(todos, id) {

}
function rename(todos, id, title) {

}
function moveCity(user, city) {

}

const todos = [{ id: 1, title: 'Buy milk', done: false }, { id: 2, title: 'Call Bo', done: false }];
console.log(toggleDone(todos, 1));`,
      solution: `function toggleDone(todos, id) {
  return todos.map(t => (t.id === id ? { ...t, done: !t.done } : t));
}
function rename(todos, id, title) {
  return todos.map(t => (t.id === id ? { ...t, title } : t));
}
function moveCity(user, city) {
  return { ...user, address: { ...user.address, city } };
}

const todos = [{ id: 1, title: 'Buy milk', done: false }, { id: 2, title: 'Call Bo', done: false }];
console.log(toggleDone(todos, 1));`,
      tests: `
        const base = () => [{ id: 1, title: 'Buy milk', done: false }, { id: 2, title: 'Call Bo', done: false }];
        test('toggle', () => { const a = base(); const b = toggleDone(a, 1); assertEqual(b[0].done, true); assertEqual(a[0].done, false, 'Do not mutate.'); assert(b !== a, 'Return a new array.'); assert(b[1] === a[1], 'Keep unchanged items as the same objects.'); });
        test('rename', () => { const a = base(); const b = rename(a, 2, 'Call Bea'); assertEqual(b[1].title, 'Call Bea'); assertEqual(a[1].title, 'Call Bo'); });
        test('nested', () => { const u = { name: 'Ana', address: { city: 'Oslo', zip: '0150' } }; const v = moveCity(u, 'Bergen'); assertEqual(v, { name: 'Ana', address: { city: 'Bergen', zip: '0150' } }); assertEqual(u.address.city, 'Oslo'); assert(v.address !== u.address, 'New address object.'); });
      `,
      hint: 'map with a spread for the matching item; spread each level for nested objects.'
    }
  ],
  quiz: [
    { q: 'setCount(count + 1) three times in one handler adds:', options: ['1', '3', '0'], answer: 0, explain: 'count is the same snapshot each time.' },
    { q: 'Why does console.log(count) right after setCount(5) show the old value?', options: ['The setter schedules a re-render; this render\'s count is fixed', 'setCount is async and slow', 'console.log is cached'], answer: 0, explain: 'State as a snapshot.' },
    { q: 'Correct way to add an item to an array in state:', options: ['setItems(prev => [...prev, item])', 'items.push(item); setItems(items)', 'items[items.length] = item'], answer: 0, explain: 'New array.' },
    { q: 'Why must hooks not be called inside if statements?', options: ['React matches hooks by call order', 'It is slower', 'Lint style only'], answer: 0, explain: 'Order must be stable.' },
    { q: 'onClick={remove(id)} is wrong because:', options: ['It calls remove during render', 'Arrow functions are required by JSX', 'id is undefined'], answer: 0, explain: 'Pass a function: () => remove(id).' }
  ],
  project: {
    id: 'state-project', title: 'Model a booking form\'s state',
    kind: 'decision',
    instructions: '<p>A hotel booking form has: check-in and check-out dates, number of guests, room type, extras (breakfast, parking), a promo code with its validation status, the computed price, and a "submitting" flag. Design the state.</p>',
    prompts: [{ label: 'State variables and their shapes.', rows: 5 }, { label: 'What is derived, and how updates happen.', rows: 4 }],
    checklist: ['Price and nights are derived, not stored.', 'Related form fields grouped (one object or reducer).', 'Promo validation status separate from the code text.', 'Updates use spreads or a reducer.', 'Submitting flag prevents double submit.'],
    model: '<p>State: <code>form = { checkIn, checkOut, guests, roomType, extras: { breakfast, parking } }</code>, <code>promo = { code, status: \'idle\' | \'checking\' | \'valid\' | \'invalid\', discount }</code>, <code>submitting</code>. Derived each render: <code>nights</code>, <code>price</code> (rate × nights + extras − discount), <code>canSubmit</code>. Updates: <code>setForm(f =&gt; ({ ...f, extras: { ...f.extras, parking: on } }))</code> or a reducer with actions like <code>setField</code>, <code>toggleExtra</code>. Disable the submit button while <code>submitting</code>.</p>',
    hint: 'Store inputs; derive totals.'
  }
});

window.LESSONS.push({
  id: 'react-effects',
  title: 'React: effects, refs and the lifecycle',
  summary: 'useEffect for syncing with the outside world, dependency arrays, cleanups, race conditions, refs for DOM access, and when you do not need an effect at all.',
  sections: [
    { heading: 'The problem', html: `<p>A search box fetches results on every keystroke. Type "re" quickly and the results for "r" arrive last and overwrite the results for "re". Meanwhile another component uses an effect to copy props into state and is always one render behind. Effects are powerful, misused often, and the React team says many of them should not exist.</p>` },
    { heading: 'How it works', html: `<ul><li><code>useEffect(setup, deps)</code> runs <code>setup</code> after the render is on screen; if <code>setup</code> returns a function, that is the cleanup.</li><li><b>Dependency array</b>: <code>[a, b]</code> re-runs when <code>a</code> or <code>b</code> changed; <code>[]</code> only on mount; no array runs after every render.</li><li>Every reactive value the effect reads (props, state, functions defined in the component) belongs in deps; the <code>react-hooks/exhaustive-deps</code> lint rule checks this.</li><li><b>Refs</b>: <code>useRef(initial)</code> gives a box <code>{ current }</code> that survives renders without causing them. Use it for DOM nodes (<code>&lt;input ref={inputRef} /&gt;</code>), timers and previous values.</li><li><b>You might not need an effect</b>: values computed from props/state belong in render; responses to a user action belong in the event handler.</li></ul><p>Play with the dependency array in the widget and watch when the effect and its cleanup run.</p>` },
    { heading: 'Under the hood', html: `<p>After commit, React compares each effect's deps with the previous render's using <code>Object.is</code>. Changed? It queues the old cleanup and the new setup. Passive effects (<code>useEffect</code>) usually run after the browser paints; <code>useLayoutEffect</code> runs before paint for measurements that must not flicker. Objects and functions created during render are new every time, so putting them in deps re-runs the effect every render; move them inside the effect or memoise them. React 19.2 adds <code>useEffectEvent</code> for reading the latest values inside an effect without making them dependencies.</p>` },
    { heading: 'Worked example', html: `<pre><code>function Search({ query }) {
  const [results, setResults] = useState([]);
  useEffect(() =&gt; {
    if (!query) { setResults([]); return; }
    const ctrl = new AbortController();
    fetch('/api/search?q=' + encodeURIComponent(query), { signal: ctrl.signal })
      .then(r =&gt; r.json())
      .then(setResults)
      .catch(e =&gt; { if (e.name !== 'AbortError') console.error(e); });
    return () =&gt; ctrl.abort();          // older request cancelled: no race
  }, [query]);
  return &lt;ResultList items={results} /&gt;;
}

// No effect needed:
const fullName = first + ' ' + last;                   // derive during render
function handleBuy() { post('/buy'); showToast(); }    // event, not effect

// Ref for DOM access
const input = useRef(null);
useEffect(() =&gt; { input.current.focus(); }, []);</code></pre>` },
    { heading: 'In real tools', html: `<p>Data fetching in effects is the most common source of bugs (races, no cache, waterfalls), so production apps use TanStack Query, SWR, React Router loaders or Next.js Server Components instead (Chapters 14 and 15). Effects remain right for subscriptions, timers, imperative libraries (charts, maps, editors), analytics on page view, and syncing to <code>document.title</code> or <code>localStorage</code>.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Missing dependencies, so the effect uses stale values.</li><li>Objects/functions from render in deps, so it runs every render (or loops when it sets state).</li><li>Copying props into state with an effect instead of deriving.</li><li>No cleanup or abort for subscriptions and fetches.</li><li>Using refs to store values that should appear on screen (changing a ref does not re-render).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Ask first: can this be computed during render or done in an event handler?</li><li>Satisfy the exhaustive-deps rule instead of silencing it.</li><li>Clean up and abort.</li><li>Prefer a data library for fetching.</li></ol>` }
  ],
  recap: [
    'Effects sync components with systems outside React.',
    'Deps decide when an effect re-runs; include every reactive value it reads.',
    'Cleanups and AbortController prevent leaks and races.',
    'Refs hold mutable values and DOM nodes without re-rendering.',
    'Derive in render and react to events in handlers instead of effects.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'effects-title', title: 'Sync the document title',
      instructions: '<p>The inbox shows a count of unread messages. Add an effect that sets <code>document.title</code> to <code>"(N) Inbox"</code> when N &gt; 0 and to <code>"Inbox"</code> when N is 0, re-running only when <code>unread</code> changes. Then use a ref for the search box: it stays uncontrolled, and the <b>Search</b> button (<code>className="go"</code>) reads <code>ref.current.value</code> and shows it in <code>&lt;p className="q"&gt;Searching: TEXT&lt;/p&gt;</code>.</p>',
      html: '<div id="root"></div>',
      starter: `import { useState, useEffect, useRef } from 'react';

function Inbox() {
  const [unread, setUnread] = useState(2);
  return (
    <div>
      <input className="search" placeholder="Search mail" />
      <button className="go">Search</button>
      <p>{unread} unread</p>
      <button className="read" onClick={() => setUnread(n => Math.max(0, n - 1))}>Mark one read</button>
    </div>
  );
}

mount(<Inbox />);`,
      solution: `import { useState, useEffect, useRef } from 'react';

function Inbox() {
  const [unread, setUnread] = useState(2);
  const [query, setQuery] = useState('');
  const search = useRef(null);
  useEffect(() => {
    document.title = unread > 0 ? '(' + unread + ') Inbox' : 'Inbox';
  }, [unread]);
  return (
    <div>
      <input ref={search} className="search" placeholder="Search mail" />
      <button className="go" onClick={() => setQuery(search.current.value)}>Search</button>
      {query && <p className="q">Searching: {query}</p>}
      <p>{unread} unread</p>
      <button className="read" onClick={() => setUnread(n => Math.max(0, n - 1))}>Mark one read</button>
    </div>
  );
}

mount(<Inbox />);`,
      tests: `
        test('title on mount', () => assertEqual(doc.title, '(2) Inbox'));
        test('ref reads the input', () => { doc.querySelector('.search').value = 'invoice'; click(doc.querySelector('.go')); assertEqual(doc.querySelector('.q') && doc.querySelector('.q').textContent, 'Searching: invoice'); });
        test('title follows unread', () => { click(doc.querySelector('.read')); assertEqual(doc.title, '(1) Inbox'); click(doc.querySelector('.read')); assertEqual(doc.title, 'Inbox'); });
      `,
      hint: 'useEffect(() => { document.title = ... }, [unread]); const search = useRef(null); <input ref={search} />, then search.current.value in the click handler.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'effects-need', title: 'Effect, render or handler?',
      instructions: '<p>Where should each piece of logic go?</p>',
      buckets: ['Compute during render', 'Event handler', 'Effect'],
      items: [
        { text: 'Filter the visible todos by the selected tab', bucket: 'Compute during render', why: 'Derived from state; no effect needed.' },
        { text: 'Send the order when the user clicks Pay', bucket: 'Event handler', why: 'Caused by a specific user action.' },
        { text: 'Connect to a chat room for the roomId prop', bucket: 'Effect', why: 'Syncs with an external system while mounted.' },
        { text: 'Show a toast after saving', bucket: 'Event handler', why: 'It belongs to the save action.' },
        { text: 'Keep a Leaflet map\'s centre in sync with a prop', bucket: 'Effect', why: 'Imperative library outside React.' },
        { text: 'Full name from first and last name', bucket: 'Compute during render', why: 'Simple derivation.' }
      ],
      hint: 'Effects are for syncing with something outside React.'
    }
  ],
  quiz: [
    { q: 'useEffect(fn, []) runs:', options: ['After the first render (mount) only', 'Every render', 'Never'], answer: 0, explain: 'Plus cleanup on unmount.' },
    { q: 'How do you prevent an older fetch overwriting newer results?', options: ['Abort it (or ignore it) in the cleanup', 'Add a setTimeout', 'Remove deps'], answer: 0, explain: 'Race condition.' },
    { q: 'Changing ref.current:', options: ['Does not cause a re-render', 'Re-renders the component', 'Throws in Strict Mode'], answer: 0, explain: 'Refs are mutable boxes.' },
    { q: 'A function defined in the component and listed in deps causes:', options: ['The effect to run every render', 'Nothing', 'A compile error'], answer: 0, explain: 'New function each render.' },
    { q: 'Which needs useLayoutEffect rather than useEffect?', options: ['Measuring an element before paint to position a tooltip', 'Fetching data', 'Logging analytics'], answer: 0, explain: 'Avoids flicker.' }
  ],
  project: {
    id: 'effects-project', title: 'Remove unnecessary effects',
    kind: 'decision',
    instructions: '<p>A component has four effects: (1) when <code>items</code> changes, <code>setTotal(sum(items))</code>; (2) when <code>submitted</code> becomes true, POST the form and reset it; (3) subscribe to <code>window</code> resize to update <code>width</code>; (4) when <code>userId</code> changes, <code>setComments([])</code> then fetch comments. Rewrite the plan.</p>',
    prompts: [{ label: 'What happens to each effect.', rows: 6 }],
    checklist: ['(1) becomes a value computed during render.', '(2) moves into the submit handler.', '(3) stays an effect with cleanup (or useSyncExternalStore).', '(4) uses a key or a data library, with abort.', 'Reasons given for each.'],
    model: '<p>(1) Delete the effect and state: <code>const total = sum(items)</code> (memoise only if measured slow). (2) The POST belongs to the submit event: <code>async function onSubmit() { await post(form); reset(); }</code>; no <code>submitted</code> flag. (3) Keep: <code>useEffect(() =&gt; { const on = () =&gt; setWidth(innerWidth); addEventListener(\'resize\', on); return () =&gt; removeEventListener(\'resize\', on); }, [])</code>, or <code>useSyncExternalStore</code>. (4) Use TanStack Query keyed by <code>userId</code> (cache, abort, no flicker); or render <code>&lt;Comments key={userId} /&gt;</code> so state resets naturally, with an aborting effect inside.</p>',
    hint: 'Derive, handle events, and keep effects for external systems.'
  }
});

window.LESSONS.push({
  id: 'react-lists',
  title: 'React: lists, keys and forms',
  summary: 'Rendering lists with stable keys, what goes wrong with index keys, controlled and uncontrolled inputs, form submission, and React 19 form actions.',
  sections: [
    { heading: 'The problem', html: `<p>A list of editable rows uses <code>key={index}</code>. Delete the first row and the text you typed in row two now shows in row one. A signup form keeps every field in state and re-renders on every keystroke, while another form reads values with <code>document.getElementById</code>. Lists and forms are where React's identity rules become visible.</p>` },
    { heading: 'How it works', html: `<ul><li>Render lists with <code>.map()</code>, giving each element a <b>key</b> that is unique among siblings and stable over time: a database id, a slug, a generated id stored with the item.</li><li>Keys tell React which component instance (with its state and DOM) belongs to which item.</li><li><b>Controlled inputs</b>: <code>value={text}</code> plus <code>onChange={e =&gt; setText(e.target.value)}</code>. React state is the source of truth; great for live validation and formatting.</li><li><b>Uncontrolled inputs</b>: the DOM keeps the value (<code>defaultValue</code>); read it on submit with <code>FormData</code> or a ref. Less code, fewer re-renders.</li><li>Handle <code>onSubmit</code> on the <code>&lt;form&gt;</code> and call <code>e.preventDefault()</code>; in React 19, <code>&lt;form action={fn}&gt;</code> receives the <code>FormData</code> directly and <code>useActionState</code> tracks pending and result.</li></ul><p>The widget runs real React with index keys and id keys side by side. Type in a row, delete the first one, and compare.</p>` },
    { heading: 'Under the hood', html: `<p>During reconciliation React builds a map from key to old fiber. For each new child it looks up the key: found and same type means "update this instance" (state and DOM kept); not found means "create"; leftover old keys are "deleted". With index keys, after deleting item 0, new item 0 (formerly item 1) matches old key 0, so it inherits the old row's state and DOM, including whatever was typed into an uncontrolled input. A key on a non-list element is also a tool: changing <code>key</code> forces a fresh instance, resetting its state.</p>` },
    { heading: 'Worked example', html: `<pre><code>function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');                       // controlled

  function onSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos(t =&gt; [...t, { id: crypto.randomUUID(), title: text.trim() }]);
    setText('');
  }
  return (
    &lt;form onSubmit={onSubmit}&gt;
      &lt;input value={text} onChange={e =&gt; setText(e.target.value)} aria-label="New todo" /&gt;
      &lt;button disabled={!text.trim()}&gt;Add&lt;/button&gt;
      &lt;ul&gt;{todos.map(t =&gt; &lt;TodoRow key={t.id} todo={t} /&gt;)}&lt;/ul&gt;
    &lt;/form&gt;
  );
}

// React 19 action form (uncontrolled)
function Signup() {
  const [state, action, pending] = useActionState(async (prev, fd) =&gt; signup(fd.get('email')), null);
  return &lt;form action={action}&gt;&lt;input name="email" /&gt;&lt;button disabled={pending}&gt;Join&lt;/button&gt;{state?.error}&lt;/form&gt;;
}</code></pre>` },
    { heading: 'In real tools', html: `<p>React Hook Form uses uncontrolled inputs and refs for speed, with Zod schemas for validation (Chapter 14). Formik and TanStack Form are alternatives. Next.js Server Actions plug into <code>&lt;form action&gt;</code> so forms work even before JavaScript loads. For long lists, TanStack Virtual or react-window render only visible rows. Angular has reactive forms; Vue has <code>v-model</code>.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Index keys on lists that reorder, filter or delete.</li><li><code>key={Math.random()}</code>: every render remounts everything.</li><li>Switching an input between controlled and uncontrolled (<code>value</code> undefined then a string).</li><li>Forgetting <code>preventDefault</code>, so the page reloads.</li><li><code>value</code> without <code>onChange</code>: a read-only field.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use ids from the data, or create one when the item is created.</li><li>Prefer uncontrolled inputs with FormData for simple forms; controlled for live validation.</li><li>Use real <code>&lt;form&gt;</code>, <code>&lt;label&gt;</code> and <code>name</code> attributes: accessibility and progressive enhancement.</li><li>Reset a subtree by changing its key.</li></ol>` }
  ],
  recap: [
    'Keys map list items to component instances; make them stable and unique.',
    'Index keys break state when items move or are removed.',
    'Controlled inputs: value + onChange; uncontrolled: defaultValue + FormData.',
    'Handle submit on the form; preventDefault or use React 19 actions.',
    'Changing a key resets a component\'s state.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'lists-todo', title: 'A filterable to-do list',
      instructions: '<p>Build <code>TodoApp</code>:</p><ul><li>a controlled input (<code>className="new"</code>) and a form whose submit adds a todo <code>{ id, title, done: false }</code> (ignore blank text, trim it, clear the input),</li><li>a <code>&lt;li&gt;</code> per todo with <code>key={todo.id}</code>, containing a checkbox that toggles <code>done</code> and the title; done items get <code>className="done"</code>,</li><li>a paragraph <code>className="left"</code> with <code>N left</code>.</li></ul><p>Use a counter for ids (<code>nextId++</code>).</p>',
      html: '<div id="root"></div>',
      starter: `import { useState } from 'react';

let nextId = 1;

function TodoApp() {
  return (
    <form onSubmit={e => e.preventDefault()}>
      <input className="new" />
      <button>Add</button>
      <ul></ul>
      <p className="left">0 left</p>
    </form>
  );
}

mount(<TodoApp />);`,
      solution: `import { useState } from 'react';

let nextId = 1;

function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  function onSubmit(e) {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    setTodos(t => [...t, { id: nextId++, title, done: false }]);
    setText('');
  }
  const toggle = id => setTodos(t => t.map(x => (x.id === id ? { ...x, done: !x.done } : x)));
  return (
    <form onSubmit={onSubmit}>
      <input className="new" value={text} onChange={e => setText(e.target.value)} />
      <button>Add</button>
      <ul>
        {todos.map(t => (
          <li key={t.id} className={t.done ? 'done' : ''}>
            <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} /> {t.title}
          </li>
        ))}
      </ul>
      <p className="left">{todos.filter(t => !t.done).length} left</p>
    </form>
  );
}

mount(<TodoApp />);`,
      tests: `
        const input = () => doc.querySelector('.new');
        const submit = () => click(doc.querySelector('form button'));
        test('adds a trimmed todo and clears', () => { type(input(), '  Buy milk '); submit(); assertEqual([...doc.querySelectorAll('li')].map(l => l.textContent.trim()), ['Buy milk']); assertEqual(input().value, ''); });
        test('ignores blank', () => { type(input(), '   '); submit(); assertEqual(doc.querySelectorAll('li').length, 1); });
        test('count and toggle', () => { type(input(), 'Call Bo'); submit(); assertEqual(doc.querySelector('.left').textContent, '2 left'); click(doc.querySelector('li input')); assertEqual(doc.querySelector('li').className, 'done'); assertEqual(doc.querySelector('.left').textContent, '1 left'); });
      `,
      hint: 'Two pieces of state: todos and text. onSubmit on the form with e.preventDefault().'
    },
    {
      kind: 'scenario', type: 'choice', id: 'lists-key', title: 'Pick the key',
      instructions: '<p>Chat messages arrive from the server with <code>{ id, author, text, sentAt }</code>. Optimistic messages typed by the user appear before the server assigns an id. Which key strategy is best?</p>',
      options: [
        { text: 'Generate a clientId when the message is created and keep it after the server responds', why: 'Stable from the first render, unique, and survives the server reply.' },
        { text: 'key={index}', why: 'New messages, deletions and reordering would mismatch state.' },
        { text: 'key={message.text}', why: 'Two people can send "ok".' },
        { text: 'key={Math.random()}', why: 'A new key every render remounts every message.' }
      ],
      answer: 0,
      hint: 'The key must exist before the server id and never change.'
    }
  ],
  quiz: [
    { q: 'What does a key identify?', options: ['Which component instance belongs to which list item', 'The CSS class', 'The database'], answer: 0, explain: 'Identity across renders.' },
    { q: 'A controlled input needs:', options: ['value and onChange', 'defaultValue only', 'A ref only'], answer: 0, explain: 'State is the source of truth.' },
    { q: 'How can you reset a component\'s state on purpose?', options: ['Change its key', 'Call reset()', 'Reload React'], answer: 0, explain: 'New key, new instance.' },
    { q: 'React 19 <form action={fn}> passes fn:', options: ['The FormData', 'The event', 'Nothing'], answer: 0, explain: 'useActionState tracks it.' },
    { q: 'Keys must be unique:', options: ['Among siblings', 'Across the whole app', 'Across the internet'], answer: 0, explain: 'Siblings only.' }
  ],
  project: {
    id: 'lists-project', title: 'Choose a form strategy',
    kind: 'decision',
    instructions: '<p>Three forms: (a) a newsletter signup (email only), (b) a 30-field insurance application with cross-field validation and save-as-draft, (c) a currency amount input that formats as you type ("1,234.50"). Pick controlled, uncontrolled, a form library or React 19 actions for each.</p>',
    prompts: [{ label: 'Choice and reason for each.', rows: 6 }],
    checklist: ['(a) uncontrolled + action/FormData.', '(b) a form library with a schema (React Hook Form + Zod).', '(c) controlled input for live formatting.', 'Mentions accessibility (labels, errors).', 'Mentions server validation too.'],
    model: '<p>(a) <code>&lt;form action={subscribe}&gt;&lt;input name="email" type="email" required&gt;</code> with <code>useActionState</code> for pending/error: least code, works before hydration. (b) React Hook Form with a Zod schema: uncontrolled performance, per-field errors, <code>watch</code> for drafts, schema shared with the server. (c) Controlled: <code>value={formatted}</code>, parse on change, keep the raw number in state. All: real labels, <code>aria-invalid</code> and error text linked with <code>aria-describedby</code>; the server validates again.</p>',
    hint: 'The more live behaviour, the more control you need.'
  }
});

window.LESSONS.push({
  id: 'react-context',
  title: 'React: context and custom hooks',
  summary: 'Sharing values deep in the tree without prop drilling, when context is the wrong tool, and packaging stateful logic into reusable custom hooks.',
  sections: [
    { heading: 'The problem', html: `<p>The current user, the theme and the language are needed by dozens of components at every depth. Passing them through every layer pollutes components that do not care. And three components each contain the same 20 lines of "fetch, loading flag, error, retry" logic.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Context</b>: <code>const ThemeContext = createContext('light')</code>; a provider sets the value for a subtree (<code>&lt;ThemeContext value={theme}&gt;</code> in React 19, <code>.Provider</code> before), and any descendant reads it with <code>useContext(ThemeContext)</code> (or <code>use(ThemeContext)</code>).</li><li>When the provided value changes, every component that reads that context re-renders.</li><li>Good fits: theme, locale, current user, a router, a form library's form state. Poor fit: fast-changing app data used by many components (use a store, Chapter 14).</li><li><b>Custom hooks</b> are functions starting with <code>use</code> that call other hooks: <code>useToggle</code>, <code>useLocalStorage</code>, <code>useDebounce</code>, <code>useOnline</code>. They share <i>logic</i>, not state: each component calling a hook gets its own state.</li></ul><p>In the widget, change the provider value and see exactly which components re-render.</p>` },
    { heading: 'Under the hood', html: `<p>Each context has a current value per provider. <code>useContext</code> walks up to the nearest provider (or uses the default) and subscribes the component. When a provider's value changes by <code>Object.is</code>, React schedules every subscribed consumer below it, even through memoised parents. That is why a provider value like <code>{ user, setUser }</code> created inline is a new object every render and re-renders all consumers: memoise it, or split contexts (state in one, setters in another). A custom hook is just a function; React sees the hooks inside it as if they were written in the component.</p>` },
    { heading: 'Worked example', html: `<pre><code>const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const value = useMemo(() =&gt; ({ user, login: setUser, logout: () =&gt; setUser(null) }), [user]);
  return &lt;AuthContext value={value}&gt;{children}&lt;/AuthContext&gt;;
}

export function useAuth() {                       // custom hook wraps the context
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside &lt;AuthProvider&gt;');
  return ctx;
}

export function useLocalStorage(key, initial) {   // custom hook with its own state
  const [value, setValue] = useState(() =&gt; JSON.parse(localStorage.getItem(key)) ?? initial);
  useEffect(() =&gt; { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}</code></pre>` },
    { heading: 'In real tools', html: `<p>React Router, TanStack Query, Redux (react-redux), React Hook Form and i18n libraries all expose a provider plus hooks (<code>useNavigate</code>, <code>useQuery</code>, <code>useSelector</code>, <code>useForm</code>, <code>useTranslation</code>). Libraries like usehooks-ts and ahooks collect common custom hooks. Vue's equivalent is provide/inject plus composables; Angular uses dependency injection.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>One giant AppContext holding everything, so any change re-renders the app.</li><li>Inline provider values (<code>value={{ user, setUser }}</code>) without memoising.</li><li>Expecting two components using the same custom hook to share state.</li><li>Naming a hook without <code>use</code>, hiding it from the lint rules.</li><li>Using context where passing one prop one level would do.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Small, focused contexts with a <code>useX()</code> hook that checks for the provider.</li><li>Memoise provider values; split state and actions if needed.</li><li>Extract custom hooks when logic repeats or a component gets hard to read.</li><li>Use a store library for high-frequency shared state.</li></ol>` }
  ],
  recap: [
    'Context passes a value to a whole subtree without prop drilling.',
    'All consumers re-render when the provider value changes.',
    'Memoise provider values and keep contexts focused.',
    'Custom hooks share logic; each caller gets its own state.',
    'Wrap context in a useX() hook that checks for the provider.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'context-theme', title: 'A theme context and a custom hook',
      instructions: '<p>Create a <code>ThemeContext</code>. <code>App</code> holds <code>theme</code> state (<code>\'light\'</code>) and provides <code>{ theme, toggle }</code>. Write a custom hook <code>useTheme()</code> that reads the context. <code>Toolbar</code> (no props!) renders <code>ThemeButton</code>, which shows the current theme as its text and toggles it on click. <code>Panel</code> renders <code>&lt;div className={"panel " + theme}&gt;</code>.</p>',
      html: '<div id="root"></div>',
      starter: `import { createContext, useContext, useState } from 'react';

function ThemeButton() {
  return <button className="theme">light</button>;
}

function Toolbar() {
  return <nav><ThemeButton /></nav>;
}

function Panel() {
  return <div className="panel light">Content</div>;
}

function App() {
  return (
    <>
      <Toolbar />
      <Panel />
    </>
  );
}

mount(<App />);`,
      solution: `import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside the provider');
  return ctx;
}

function ThemeButton() {
  const { theme, toggle } = useTheme();
  return <button className="theme" onClick={toggle}>{theme}</button>;
}

function Toolbar() {
  return <nav><ThemeButton /></nav>;
}

function Panel() {
  const { theme } = useTheme();
  return <div className={'panel ' + theme}>Content</div>;
}

function App() {
  const [theme, setTheme] = useState('light');
  const toggle = () => setTheme(t => (t === 'light' ? 'dark' : 'light'));
  return (
    <ThemeContext value={{ theme, toggle }}>
      <Toolbar />
      <Panel />
    </ThemeContext>
  );
}

mount(<App />);`,
      tests: `
        const b = () => doc.querySelector('.theme');
        test('light at first', () => { assertEqual(b().textContent, 'light'); assertEqual(doc.querySelector('.panel').className, 'panel light'); });
        test('toggle reaches both', () => { click(b()); assertEqual(b().textContent, 'dark'); assertEqual(doc.querySelector('.panel').className, 'panel dark'); });
        test('toggles back', () => { click(b()); assertEqual(b().textContent, 'light'); });
      `,
      hint: 'const ThemeContext = createContext(null); wrap children in <ThemeContext value={{ theme, toggle }}>; useTheme() returns useContext(ThemeContext).'
    },
    {
      id: 'context-hook-logic', title: 'Logic you would put in a custom hook',
      instructions: '<p>Custom hooks often wrap plain logic. Write <code>createDebouncer(ms)</code> returning <code>{ push(value, now), flush(now) }</code>: <code>push</code> records the latest value and the time; <code>flush(now)</code> returns the latest value if at least <code>ms</code> milliseconds passed since the last push (and then forgets it), otherwise <code>undefined</code>. A <code>useDebounce</code> hook would call this with timers.</p>',
      starter: `function createDebouncer(ms) {

}

const d = createDebouncer(300);
d.push('r', 0); d.push('re', 100); d.push('rea', 200);
console.log(d.flush(400), d.flush(500));   // undefined 'rea'`,
      solution: `function createDebouncer(ms) {
  let value, at = null;
  return {
    push(v, now) { value = v; at = now; },
    flush(now) {
      if (at === null || now - at < ms) return undefined;
      const v = value; at = null; value = undefined;
      return v;
    }
  };
}

const d = createDebouncer(300);
d.push('r', 0); d.push('re', 100); d.push('rea', 200);
console.log(d.flush(400), d.flush(500));   // undefined 'rea'`,
      tests: `
        test('waits for quiet', () => { const d = createDebouncer(300); d.push('r', 0); d.push('re', 100); d.push('rea', 200); assertEqual([d.flush(400), d.flush(500)], [undefined, 'rea']); });
        test('forgets after flush', () => { const d = createDebouncer(100); d.push('x', 0); d.flush(100); assertEqual(d.flush(500), undefined); });
        test('nothing pushed', () => assertEqual(createDebouncer(10).flush(99), undefined));
      `,
      hint: 'Keep the last value and the time it was pushed.'
    }
  ],
  quiz: [
    { q: 'When a context value changes, which components re-render?', options: ['Every component that reads that context below the provider', 'Only the provider', 'The whole app always'], answer: 0, explain: 'Consumers subscribe.' },
    { q: 'Two components call useToggle(). Do they share state?', options: ['No, each gets its own', 'Yes, always', 'Only if in the same file'], answer: 0, explain: 'Hooks share logic, not state.' },
    { q: 'Why memoise a provider value object?', options: ['A new object every render re-renders all consumers', 'Context requires it', 'To save memory'], answer: 0, explain: 'Object.is comparison.' },
    { q: 'A good use of context:', options: ['Theme or current user', 'A list updated 60 times a second', 'A single prop one level down'], answer: 0, explain: 'Slow-changing, widely needed.' },
    { q: 'Custom hook names must start with:', options: ['use', 'hook', 'get'], answer: 0, explain: 'So lint rules apply.' }
  ],
  project: {
    id: 'context-project', title: 'Untangle a giant context',
    kind: 'decision',
    instructions: '<p>An app has one <code>AppContext</code> with <code>{ user, theme, locale, cart, notifications, setUser, setTheme, addToCart, ... }</code>. Every cart change re-renders the whole app and typing in a search box is slow. Plan the refactor.</p>',
    prompts: [{ label: 'New structure.', rows: 5 }, { label: 'Migration steps.', rows: 3 }],
    checklist: ['Split into focused contexts (auth, theme/locale).', 'Cart and notifications move to a store or server-state library.', 'Memoised provider values.', 'useX() hooks hide the context objects.', 'Incremental migration.'],
    model: '<p>AuthContext (<code>user</code>, <code>login</code>, <code>logout</code>) and PreferencesContext (<code>theme</code>, <code>locale</code>), each memoised and exposed via <code>useAuth()</code> / <code>usePreferences()</code>. Cart moves to Zustand (components subscribe to slices, e.g. <code>useCart(s =&gt; s.count)</code>). Notifications come from TanStack Query. Migration: add the new hooks implemented on top of AppContext first, switch components to them, then replace the implementations one by one and delete AppContext.</p>',
    hint: 'Split by how often values change and who reads them.'
  }
});

window.LESSONS.push({
  id: 'react-perf',
  title: 'React: performance, memo and the React Compiler',
  summary: 'Why components re-render, measuring with the Profiler, memo, useMemo and useCallback, what the React Compiler automates, transitions, and list virtualisation.',
  sections: [
    { heading: 'The problem', html: `<p>Typing in a search box above a 1,000-row table feels sticky. Someone wraps everything in <code>useMemo</code> and <code>useCallback</code>, the code gets harder to read, and it is still slow because one inline object prop defeats all of it. Performance work starts with knowing exactly why a component re-renders.</p>` },
    { heading: 'How it works', html: `<ul><li>A component re-renders when its <b>state</b> changes, its <b>parent</b> re-renders, or a <b>context</b> it reads changes. Props changing is not a separate cause: children re-render with their parent by default.</li><li><code>memo(Component)</code> skips a re-render when every prop is <code>Object.is</code>-equal to last time.</li><li><code>useMemo(fn, deps)</code> caches a computed value; <code>useCallback(fn, deps)</code> caches a function. They matter for expensive calculations and for keeping props stable for memoised children.</li><li>The <b>React Compiler</b> (stable since 2025) analyses components at build time and inserts this memoisation automatically.</li><li><code>useTransition</code> and <code>useDeferredValue</code> mark updates as non-urgent so typing stays responsive while a big list re-renders.</li><li><b>Virtualisation</b> renders only the rows on screen.</li></ul><p>The 3D lab follows one keystroke through a table and shows each fix.</p>` },
    { heading: 'Under the hood', html: `<p>Rendering a component is calling a function and diffing its output: usually microseconds. Problems come from rendering thousands of components, or expensive work inside render. <code>memo</code> adds a shallow comparison per render; it only pays off when props are actually stable. Inline <code>{}</code>, <code>[]</code> and <code>() =&gt; {}</code> are new every render, so a memoised child receiving them always re-renders. The compiler fixes this by caching JSX and values per component based on what they read, which is why many teams can delete manual <code>useMemo</code>/<code>useCallback</code>.</p>` },
    { heading: 'Worked example', html: `<pre><code>const Row = memo(function Row({ order, onSelect }) { /* ... */ });

function Orders({ orders }) {
  const [filter, setFilter] = useState('');
  const deferred = useDeferredValue(filter);                      // typing stays urgent
  const visible = useMemo(
    () =&gt; orders.filter(o =&gt; o.customer.includes(deferred)), [orders, deferred]);
  const onSelect = useCallback(id =&gt; setSelected(id), []);        // stable for memo(Row)
  return (&lt;&gt;
    &lt;input value={filter} onChange={e =&gt; setFilter(e.target.value)} /&gt;
    {visible.map(o =&gt; &lt;Row key={o.id} order={o} onSelect={onSelect} /&gt;)}
  &lt;/&gt;);
}
// With the React Compiler enabled, the memo/useMemo/useCallback lines are unnecessary.</code></pre>` },
    { heading: 'In real tools', html: `<p>React DevTools Profiler records commits and shows which components rendered and why ("Hook 1 changed", "Parent rendered"). "Highlight updates" flashes re-rendering components. The React Compiler is a Babel/SWC plugin enabled in Vite, Next.js and Expo configs. TanStack Virtual and react-window handle long lists. Chrome's Performance panel and Lighthouse measure the whole page (Interaction to Next Paint).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Optimising without profiling.</li><li><code>memo</code> on a child that receives inline objects or callbacks.</li><li><code>useMemo</code> for trivial calculations.</li><li>State kept too high (a modal's open flag in the app root re-renders everything).</li><li>Rendering 10,000 rows instead of virtualising.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Measure with the Profiler first.</li><li>Move state down to where it is used; pass children to avoid re-rendering them.</li><li>Enable the React Compiler; keep components pure so it can optimise them.</li><li>Defer heavy updates; virtualise long lists.</li></ol>` }
  ],
  recap: [
    'Components re-render on state, parent render or context change.',
    'memo skips renders only when all props are stable.',
    'useMemo/useCallback keep values stable; the React Compiler automates it.',
    'Transitions and deferred values keep typing responsive.',
    'Profile first; move state down; virtualise long lists.'
  ],
  exercises: [
    {
      id: 'perf-shallow', title: 'The comparison memo uses',
      instructions: '<p>Write <code>shallowEqual(a, b)</code>: true when both objects have the same keys and every value is <code>Object.is</code>-equal. Then write <code>wouldRerender(prevProps, nextProps)</code> that returns <code>!shallowEqual(...)</code>. The tests show why inline objects defeat <code>memo</code>.</p>',
      starter: `function shallowEqual(a, b) {

}
function wouldRerender(prev, next) {

}

const onSelect = () => {};
console.log(wouldRerender({ id: 1, onSelect }, { id: 1, onSelect }));   // false`,
      solution: `function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && Object.is(a[k], b[k]));
}
function wouldRerender(prev, next) {
  return !shallowEqual(prev, next);
}

const onSelect = () => {};
console.log(wouldRerender({ id: 1, onSelect }, { id: 1, onSelect }));   // false`,
      tests: `
        const f = () => {};
        test('stable props skip', () => assertEqual(wouldRerender({ id: 1, f }, { id: 1, f }), false));
        test('inline function re-renders', () => assertEqual(wouldRerender({ id: 1, f: () => {} }, { id: 1, f: () => {} }), true));
        test('inline object re-renders', () => assertEqual(wouldRerender({ style: { a: 1 } }, { style: { a: 1 } }), true));
        test('extra key', () => assertEqual(shallowEqual({ a: 1 }, { a: 1, b: 2 }), false));
        test('NaN equal', () => assertEqual(shallowEqual({ x: NaN }, { x: NaN }), true));
      `,
      hint: 'Compare key counts, then Object.is on each key.'
    },
    {
      kind: 'scenario', type: 'order', id: 'perf-order', title: 'Fix a slow screen in the right order',
      instructions: '<p>Put these steps in the order you should take them.</p>',
      items: [
        'Record the slow interaction with the React DevTools Profiler',
        'Find which components render and why',
        'Move state down or restructure so fewer components depend on it',
        'Enable the React Compiler (or add memo where the Profiler proves it helps)',
        'Defer or virtualise large lists if rendering is still heavy',
        'Profile again to confirm the improvement'
      ],
      hint: 'Measure, understand, restructure, then optimise, then measure.'
    }
  ],
  quiz: [
    { q: 'By default, when a parent re-renders, its children:', options: ['Re-render too', 'Never re-render', 'Re-render only if props changed'], answer: 0, explain: 'Unless memoised.' },
    { q: 'memo(Row) still re-renders every time because Row gets style={{ color: "red" }}. Why?', options: ['A new object each render fails Object.is', 'memo ignores style', 'Colors are slow'], answer: 0, explain: 'Inline objects are new.' },
    { q: 'What does the React Compiler do?', options: ['Inserts memoisation automatically at build time', 'Compiles React to WebAssembly', 'Replaces JSX with HTML'], answer: 0, explain: 'Fewer manual useMemo/useCallback.' },
    { q: 'useDeferredValue helps when:', options: ['A big re-render makes typing lag', 'Fetching data', 'Styling'], answer: 0, explain: 'Urgent vs non-urgent updates.' },
    { q: 'First step for any performance issue:', options: ['Profile and measure', 'Wrap everything in useMemo', 'Rewrite in another framework'], answer: 0, explain: 'Find the real cause.' }
  ],
  project: {
    id: 'perf-project', title: 'Performance review of a dashboard',
    kind: 'decision',
    instructions: '<p>A dashboard: the App component holds <code>now</code> (updated every second for a clock), the user, filters and 5,000 transactions; it renders a header with the clock, a filters bar, a chart and a transaction table. CPU is busy all the time and the table scrolls poorly. Write your findings and plan.</p>',
    prompts: [{ label: 'Findings.', rows: 4 }, { label: 'Plan.', rows: 4 }],
    checklist: ['The clock state at the root re-renders everything every second.', 'Move the clock into its own component.', 'Virtualise the 5,000-row table.', 'Memoise the chart data computation or let the compiler.', 'Verify with the Profiler.'],
    model: '<p>Findings: <code>now</code> lives in App, so every second the whole tree, including 5,000 rows and the chart, re-renders. The table renders all rows. Plan: 1) move the clock into <code>&lt;Clock /&gt;</code> with its own state, so only it updates each second; 2) virtualise the table with TanStack Virtual; 3) compute chart series with <code>useMemo</code> on <code>[transactions, filters]</code> (or enable the React Compiler); 4) <code>useDeferredValue</code> for filter changes; 5) Profiler before and after, target under 16 ms commits.</p>',
    hint: 'The fastest render is the one that does not happen.'
  }
});

window.LESSONS.push({
  id: 'react-patterns',
  title: 'React: common mistakes and patterns',
  summary: 'useReducer for complex state, compound components, render props and hooks, error boundaries, Suspense, portals, and the anti-patterns reviewers flag most.',
  sections: [
    { heading: 'The problem', html: `<p>A checkout component has grown to 600 lines with 14 <code>useState</code> calls, five effects that update each other, and a crash in one widget blanks the whole page. Experienced React developers recognise these shapes and reach for a handful of patterns.</p>` },
    { heading: 'How it works', html: `<ul><li><b>useReducer</b>: put state transitions in one pure function <code>(state, action) =&gt; newState</code>; components <code>dispatch({ type: 'added', item })</code>. Easy to test and reason about.</li><li><b>Compound components</b>: a parent shares state with its parts via context: <code>&lt;Tabs&gt;&lt;Tabs.List&gt;&lt;Tabs.Tab&gt;</code>.</li><li><b>Custom hooks</b> replaced most render props and higher-order components for sharing logic.</li><li><b>Error boundaries</b> catch render errors in a subtree and show a fallback (class component or the <code>react-error-boundary</code> package).</li><li><b>Suspense</b> shows a fallback while children wait for code (<code>lazy</code>) or data.</li><li><b>Portals</b> render modals and tooltips into <code>document.body</code> while keeping React context and events.</li></ul>` },
    { heading: 'Under the hood', html: `<p>A reducer is called by React with the current state and each queued action, so it must be pure: no fetching, no mutation. Error boundaries work because React unwinds a failed render up to the nearest boundary and renders its fallback instead; they do not catch errors in event handlers or async code (use try/catch there). Suspense works by a child "suspending" (throwing a promise, or using <code>use(promise)</code>); React shows the nearest Suspense fallback and retries when the promise resolves.</p>` },
    { heading: 'Worked example', html: `<pre><code>function cartReducer(state, action) {
  switch (action.type) {
    case 'added':   return { ...state, items: [...state.items, { ...action.item, qty: 1 }] };
    case 'removed': return { ...state, items: state.items.filter(i =&gt; i.id !== action.id) };
    case 'cleared': return { ...state, items: [] };
    default: throw new Error('Unknown action ' + action.type);
  }
}
const [cart, dispatch] = useReducer(cartReducer, { items: [] });

&lt;ErrorBoundary fallback={&lt;p&gt;Chart unavailable&lt;/p&gt;}&gt;
  &lt;Suspense fallback={&lt;Spinner /&gt;}&gt;
    &lt;SalesChart /&gt;                       {/* lazy-loaded or data-suspending */}
  &lt;/Suspense&gt;
&lt;/ErrorBoundary&gt;

createPortal(&lt;Modal /&gt;, document.body);</code></pre>` },
    { heading: 'In real tools', html: `<p>Radix UI, Headless UI and React Aria are built from compound components and hooks. Redux Toolkit is reducers at app scale. Next.js turns <code>error.js</code> and <code>loading.js</code> files into error boundaries and Suspense boundaries automatically. Sentry wraps error boundaries to report crashes.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Effects that set state that triggers other effects (effect chains) instead of computing in one handler or reducer.</li><li>Defining components inside components.</li><li>Huge components mixing data fetching, logic and markup.</li><li>No error boundary: one widget crash blanks the page.</li><li>Reaching into children with <code>cloneElement</code> instead of composition or context.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use a reducer when updates involve several values or many action types.</li><li>Split: container (data) and presentational (markup) components or hooks.</li><li>Put error boundaries around independent regions.</li><li>Prefer composition, context and hooks to older patterns.</li></ol>` }
  ],
  recap: [
    'useReducer centralises transitions in a pure function.',
    'Compound components share state through context.',
    'Error boundaries contain render crashes; Suspense shows loading fallbacks.',
    'Portals render outside the parent DOM but keep React context.',
    'Avoid effect chains and components defined inside components.'
  ],
  exercises: [
    {
      kind: 'dom', id: 'patterns-reducer', title: 'A cart with useReducer',
      instructions: '<p>Write <code>cartReducer</code> handling <code>added</code> (add <code>{ ...item, qty: 1 }</code>, or increase qty if the id is already there), <code>removed</code> (by id) and <code>cleared</code>. Wire it with <code>useReducer</code>: the three product buttons dispatch <code>added</code>, each cart row has a remove button (<code>className="rm"</code>), and <code>.count</code> shows the total quantity.</p>',
      html: '<div id="root"></div>',
      starter: `import { useReducer } from 'react';

const PRODUCTS = [{ id: 'mug', name: 'Mug' }, { id: 'lamp', name: 'Lamp' }];

function cartReducer(state, action) {
  return state;
}

function Shop() {
  const cart = { items: [] };
  return (
    <div>
      {PRODUCTS.map(p => <button key={p.id} className={'add-' + p.id}>Add {p.name}</button>)}
      <ul>
        {cart.items.map(i => <li key={i.id}>{i.name} × {i.qty} <button className="rm">x</button></li>)}
      </ul>
      <p className="count">0</p>
      <button className="clear">Clear</button>
    </div>
  );
}

mount(<Shop />);`,
      solution: `import { useReducer } from 'react';

const PRODUCTS = [{ id: 'mug', name: 'Mug' }, { id: 'lamp', name: 'Lamp' }];

function cartReducer(state, action) {
  switch (action.type) {
    case 'added': {
      const found = state.items.find(i => i.id === action.item.id);
      return found
        ? { ...state, items: state.items.map(i => (i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i)) }
        : { ...state, items: [...state.items, { ...action.item, qty: 1 }] };
    }
    case 'removed': return { ...state, items: state.items.filter(i => i.id !== action.id) };
    case 'cleared': return { ...state, items: [] };
    default: return state;
  }
}

function Shop() {
  const [cart, dispatch] = useReducer(cartReducer, { items: [] });
  const count = cart.items.reduce((s, i) => s + i.qty, 0);
  return (
    <div>
      {PRODUCTS.map(p => <button key={p.id} className={'add-' + p.id} onClick={() => dispatch({ type: 'added', item: p })}>Add {p.name}</button>)}
      <ul>
        {cart.items.map(i => <li key={i.id}>{i.name} × {i.qty} <button className="rm" onClick={() => dispatch({ type: 'removed', id: i.id })}>x</button></li>)}
      </ul>
      <p className="count">{count}</p>
      <button className="clear" onClick={() => dispatch({ type: 'cleared' })}>Clear</button>
    </div>
  );
}

mount(<Shop />);`,
      tests: `
        const rows = () => [...doc.querySelectorAll('li')].map(l => l.textContent.replace(' x', ''));
        test('add and merge', () => { click(doc.querySelector('.add-mug')); click(doc.querySelector('.add-lamp')); click(doc.querySelector('.add-mug')); assertEqual(rows(), ['Mug × 2', 'Lamp × 1']); assertEqual(doc.querySelector('.count').textContent, '3'); });
        test('remove', () => { click(doc.querySelector('li .rm')); assertEqual(rows(), ['Lamp × 1']); });
        test('clear', () => { click(doc.querySelector('.clear')); assertEqual(rows(), []); assertEqual(doc.querySelector('.count').textContent, '0'); });
        test('reducer is pure', () => { const s = { items: [] }; const n = cartReducer(s, { type: 'added', item: { id: 'x', name: 'X' } }); assertEqual(s.items.length, 0); assertEqual(n.items.length, 1); });
      `,
      hint: 'const [cart, dispatch] = useReducer(cartReducer, { items: [] }); return new objects from each case.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'patterns-review', title: 'Approve or request changes?',
      instructions: '<p>Code review: which snippets are fine and which are anti-patterns?</p>',
      buckets: ['Fine', 'Anti-pattern'],
      items: [
        { text: 'function List() { function Row() {...}; return items.map(i => <Row />) }', bucket: 'Anti-pattern', why: 'Row is a new component type every render, so rows remount and lose state.' },
        { text: 'useEffect(() => { setFullName(first + " " + last) }, [first, last])', bucket: 'Anti-pattern', why: 'Derive during render.' },
        { text: '<ErrorBoundary fallback={<Oops />}><Widget /></ErrorBoundary>', bucket: 'Fine', why: 'Contains crashes.' },
        { text: 'const [state, dispatch] = useReducer(reducer, init) for a 6-step wizard', bucket: 'Fine', why: 'Many related transitions.' },
        { text: 'createPortal(<Tooltip />, document.body)', bucket: 'Fine', why: 'Escapes overflow:hidden parents.' },
        { text: 'A reducer that calls fetch() and returns its promise', bucket: 'Anti-pattern', why: 'Reducers must be pure and synchronous.' }
      ],
      hint: 'Purity, identity and containment.'
    }
  ],
  quiz: [
    { q: 'A reducer must be:', options: ['Pure: same inputs, same output, no side effects', 'Async', 'A class'], answer: 0, explain: 'React may call it more than once.' },
    { q: 'Error boundaries catch:', options: ['Errors during rendering of their subtree', 'Errors in event handlers', 'Network errors automatically'], answer: 0, explain: 'Use try/catch in handlers.' },
    { q: 'Suspense shows its fallback when:', options: ['A child is waiting for code or data', 'A child throws an error', 'The user scrolls'], answer: 0, explain: 'Errors go to error boundaries.' },
    { q: 'Why use a portal for a modal?', options: ['To render outside clipping/stacking parents while keeping context', 'Portals are faster', 'Modals require it'], answer: 0, explain: 'DOM placement vs React tree.' },
    { q: 'Compound components like <Tabs.Tab> share state via:', options: ['Context', 'Global variables', 'cloneElement only'], answer: 0, explain: 'Parent provides, parts consume.' }
  ],
  project: {
    id: 'patterns-project', title: 'Refactor a 600-line checkout',
    kind: 'decision',
    instructions: '<p>The Checkout component has 14 useState calls (address fields, shipping method, payment fields, step, errors, loading flags), 5 effects that update each other ("when shipping changes, recompute total; when total changes, revalidate payment"...), and no error handling around the third-party payment widget. Plan the refactor.</p>',
    prompts: [{ label: 'New structure.', rows: 5 }, { label: 'How the effect chain disappears.', rows: 3 }],
    checklist: ['A reducer or form library for the steps and fields.', 'Totals derived during render.', 'Step components (Address, Shipping, Payment, Review).', 'Error boundary around the payment widget.', 'Side effects only in handlers or one effect for the widget.'],
    model: '<p>Structure: <code>CheckoutProvider</code> with <code>useReducer(checkoutReducer)</code> (actions: <code>fieldChanged</code>, <code>stepNext</code>, <code>stepBack</code>, <code>submitted</code>, <code>failed</code>), steps as separate components reading <code>useCheckout()</code>. Totals and validation are pure functions of state, computed during render, so the five effects vanish. The payment widget sits in <code>&lt;ErrorBoundary fallback={&lt;PaymentUnavailable /&gt;}&gt;</code> with one effect to mount/unmount it. Submission is an async handler that dispatches results.</p>',
    hint: 'Reducer + derived values + boundaries.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Why does {items.length && <List />} sometimes show 0?', options: ['0 && x is 0, and React renders numbers', 'List renders 0', 'JSX bug'], answer: 0, explain: 'Use length > 0.' },
  { q: 'Three setCount(count + 1) calls in one click add:', options: ['1', '3', '2'], answer: 0, explain: 'Use setCount(c => c + 1).' },
  { q: 'An effect that fetches on query change should, in its cleanup:', options: ['Abort the previous request', 'Clear the whole cache', 'Reload the page'], answer: 0, explain: 'Avoids races.' },
  { q: 'Deleting the first row of a list using index keys can:', options: ['Move typed input to the wrong row', 'Delete all rows', 'Throw an error'], answer: 0, explain: 'Identity mismatch.' },
  { q: 'What does the React Compiler automate?', options: ['Memoisation of values, callbacks and JSX', 'Data fetching', 'Routing'], answer: 0, explain: 'Fewer manual useMemo/useCallback.' }
);

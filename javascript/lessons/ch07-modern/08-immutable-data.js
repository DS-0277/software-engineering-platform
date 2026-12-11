window.LESSONS.push({
  id: 'immutable-data',
  title: 'Immutable Data Patterns',
  summary: 'Update data by making new versions instead of changing it: the non-mutating array methods, nested updates, structural sharing, and why apps like React depend on this.',
  sections: [
    {
      heading: 'Why not just change it?',
      html: `
        <p>Changing (mutating) data in place is simple, but in bigger programs it causes trouble: another part of the app still holds the same object and sees it change unexpectedly; you can not compare "before" and "after"; undo is hard.</p>
        <p>With <b>immutable updates</b>, you never change existing data. You create a <b>new version</b> with the change. Then:</p>
        <ul>
          <li>"Did it change?" is a fast <code>===</code> check: a new object means something changed.</li>
          <li>Old versions stay valid, so undo, history and time-travel debugging are easy.</li>
          <li>Nobody can surprise you by changing data you are holding.</li>
        </ul>
        <p>UI libraries like React and state stores like Redux are built on this idea.</p>`
    },
    {
      heading: 'Methods that change vs methods that copy',
      html: `
        <p>Some array methods <b>mutate</b>: <code>push</code>, <code>pop</code>, <code>shift</code>, <code>unshift</code>, <code>splice</code>, <code>sort</code>, <code>reverse</code>, <code>fill</code>. Modern JavaScript adds copying versions of the tricky ones:</p>
        <table class="tbl">
          <tr><th>Mutates</th><th>Returns a new array instead</th></tr>
          <tr><td><code>arr.sort()</code></td><td><code>arr.toSorted()</code></td></tr>
          <tr><td><code>arr.reverse()</code></td><td><code>arr.toReversed()</code></td></tr>
          <tr><td><code>arr.splice(i, n, ...items)</code></td><td><code>arr.toSpliced(i, n, ...items)</code></td></tr>
          <tr><td><code>arr[i] = x</code></td><td><code>arr.with(i, x)</code></td></tr>
          <tr><td><code>arr.push(x)</code></td><td><code>[...arr, x]</code></td></tr>
        </table>
        <p><code>map</code>, <code>filter</code>, <code>slice</code>, <code>concat</code> and spread always return new arrays.</p>`,
      examples: [
        {
          code: `const scores = [40, 10, 30];

const sorted = scores.toSorted((a, b) => a - b);
const fixed = scores.with(1, 99);
const removed = scores.toSpliced(0, 1);
const added = [...scores, 50];
const without30 = scores.filter((s) => s !== 30);

console.log(scores);   // unchanged: [40, 10, 30]
console.log(sorted, fixed, removed, added, without30);`
        }
      ]
    },
    {
      heading: 'Updating nested data',
      html: `
        <p>To change something deep inside, copy <b>every level on the path</b> to it, and reuse everything else. With spread that looks like a staircase:</p>`,
      examples: [
        {
          code: `const state = {
  user: { name: "Ada", settings: { theme: "light", fontSize: 14 } },
  todos: [{ id: 1, text: "Learn", done: false }, { id: 2, text: "Build", done: false }]
};

// Change the theme: copy state, user and settings. todos is reused as is.
const dark = {
  ...state,
  user: { ...state.user, settings: { ...state.user.settings, theme: "dark" } }
};

// Toggle todo 2: map gives a new array; only the changed todo is copied.
const toggled = {
  ...state,
  todos: state.todos.map((t) => (t.id === 2 ? { ...t, done: !t.done } : t))
};

console.log(state.user.settings.theme, dark.user.settings.theme);
console.log(dark.todos === state.todos);              // true: shared, not copied
console.log(toggled.todos[0] === state.todos[0]);     // true: unchanged todo is shared
console.log(toggled.todos[1].done);`
        }
      ]
    },
    {
      heading: 'Structural sharing',
      html: `
        <p>Copying only the changed path and reusing the rest is called <b>structural sharing</b>. A new version of a big state tree costs only as much as the depth of the change, not the size of the whole tree. And because nothing is ever mutated, sharing is completely safe.</p>
        <p>Libraries like <b>Immer</b> let you write normal "mutating" code on a draft and produce the structurally shared copy for you. Under the hood they do what you just did by hand.</p>`,
      examples: [
        {
          caption: 'A small helper that sets a value at a path, immutably:',
          code: `function setIn(obj, [key, ...rest], value) {
  const current = obj ?? (typeof key === "number" ? [] : {});
  const next = rest.length ? setIn(current[key], rest, value) : value;
  if (Array.isArray(current)) return current.with(key, next);
  return { ...current, [key]: next };
}

const s1 = { a: { b: { c: 1 } }, big: { untouched: true } };
const s2 = setIn(s1, ["a", "b", "c"], 2);
console.log(s1.a.b.c, s2.a.b.c);   // 1 2
console.log(s1.big === s2.big);    // true: shared`
        }
      ]
    },
    {
      heading: 'Freezing to catch mistakes',
      html: `
        <p>Immutability is a discipline: JavaScript will not stop you from mutating. A helper that <b>deep-freezes</b> objects during development makes accidental mutation fail loudly (in strict mode) or do nothing, so you notice.</p>`,
      examples: [
        {
          code: `"use strict";
function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}
const config = deepFreeze({ server: { port: 8080 } });
try {
  config.server.port = 1;
} catch (e) {
  console.log(e.name + ": " + e.message);
}`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'imm-todo',
      title: 'Immutable todo helpers',
      instructions: `<p>Write three functions that never change their input: <code>addTodo(todos, text)</code> adds <code>{ id, text, done: false }</code> where id is one more than the largest id (or 1); <code>toggleTodo(todos, id)</code> flips <code>done</code> on that todo; <code>removeTodo(todos, id)</code> removes it.</p>`,
      starter: `function addTodo(todos, text) {}
function toggleTodo(todos, id) {}
function removeTodo(todos, id) {}`,
      hint: 'addTodo: const id = Math.max(0, ...todos.map((t) => t.id)) + 1; return [...todos, { id, text, done: false }]. toggle: map with a spread copy. remove: filter.',
      solution: `function addTodo(todos, text) {
  const id = Math.max(0, ...todos.map((t) => t.id)) + 1;
  return [...todos, { id, text, done: false }];
}
function toggleTodo(todos, id) {
  return todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}
function removeTodo(todos, id) {
  return todos.filter((t) => t.id !== id);
}`,
      tests: `
        const start = Object.freeze([Object.freeze({ id: 1, text: 'a', done: false }), Object.freeze({ id: 4, text: 'b', done: false })]);
        test('add', () => assertEqual(addTodo(start, 'c')[2], { id: 5, text: 'c', done: false }));
        test('add to empty', () => assertEqual(addTodo([], 'x'), [{ id: 1, text: 'x', done: false }]));
        test('toggle', () => assertEqual(toggleTodo(start, 4)[1].done, true));
        test('toggle keeps other objects', () => assert(toggleTodo(start, 4)[0] === start[0], 'Reuse the unchanged todos.'));
        test('remove', () => assertEqual(removeTodo(start, 1), [{ id: 4, text: 'b', done: false }]));
        test('original untouched', () => assertEqual(start.length, 2));
      `
    },
    {
      id: 'imm-nested',
      title: 'Update a nested setting',
      instructions: `<p>Write <code>setFontSize(state, size)</code> that returns a new state with <code>state.user.settings.fontSize</code> set to <code>size</code>. Everything not on that path must be the <b>same object</b> as before (shared), and the input must not change.</p>`,
      starter: `function setFontSize(state, size) {

}`,
      hint: 'return { ...state, user: { ...state.user, settings: { ...state.user.settings, fontSize: size } } };',
      solution: `function setFontSize(state, size) {
  return { ...state, user: { ...state.user, settings: { ...state.user.settings, fontSize: size } } };
}`,
      tests: `
        const s = { user: { name: 'Ada', settings: { fontSize: 14, theme: 'light' }, tags: ['x'] }, todos: [] };
        test('sets the value', () => assertEqual(setFontSize(s, 18).user.settings.fontSize, 18));
        test('keeps other values', () => assertEqual(setFontSize(s, 18).user.settings.theme, 'light'));
        test('input unchanged', () => { setFontSize(s, 30); assertEqual(s.user.settings.fontSize, 14); });
        test('shares untouched parts', () => { const n = setFontSize(s, 18); assert(n.todos === s.todos && n.user.tags === s.user.tags, 'Reuse parts that did not change.'); });
      `
    }
  ],
  mistakes: [
    'Calling <code>sort()</code> or <code>reverse()</code> on an array from props or state. Use <code>toSorted()</code> / <code>toReversed()</code> or copy first.',
    'Copying only the top level, then mutating something nested.',
    'Deep-cloning the whole state for every tiny change, which is slow and breaks "did it change?" checks.',
    'Forgetting that <code>const</code> does not make an object immutable; it only stops reassigning the variable.'
  ],
  recap: [
    'Immutable updates create new versions instead of changing data in place.',
    '<code>toSorted</code>, <code>toReversed</code>, <code>toSpliced</code> and <code>with</code> are copying versions of mutating methods.',
    'For nested data, copy each level on the path to the change; share the rest (structural sharing).',
    'A changed object is a new object, so <code>===</code> tells you what changed.'
  ],
  project: {
    id: 'imm-project',
    title: 'Project: A reducer with undo',
    instructions: `<p>Write a <b>reducer</b>, the pattern used by Redux and React's <code>useReducer</code>: <code>reducer(state, action)</code> returns a new state and never mutates. The state is <code>{ items: [], history: [] }</code>. Support:</p>
      <ul>
        <li><code>{ type: "add", item }</code>: append the item.</li>
        <li><code>{ type: "remove", index }</code>: remove the item at that index.</li>
        <li><code>{ type: "undo" }</code>: go back to the items before the last add or remove.</li>
        <li>Any other type: return the <b>same</b> state object.</li>
      </ul>
      <p>For add and remove, push the old <code>items</code> array onto <code>history</code> (as a new history array).</p>`,
    starter: `function reducer(state, action) {

}`,
    hint: 'switch (action.type) { case "add": return { items: [...state.items, action.item], history: [...state.history, state.items] }; case "undo": if (!state.history.length) return state; return { items: state.history.at(-1), history: state.history.slice(0, -1) }; ... }',
    solution: `function reducer(state, action) {
  switch (action.type) {
    case "add":
      return { items: [...state.items, action.item], history: [...state.history, state.items] };
    case "remove":
      return { items: state.items.toSpliced(action.index, 1), history: [...state.history, state.items] };
    case "undo":
      if (state.history.length === 0) return state;
      return { items: state.history.at(-1), history: state.history.slice(0, -1) };
    default:
      return state;
  }
}`,
    tests: `
      const empty = Object.freeze({ items: Object.freeze([]), history: Object.freeze([]) });
      test('add', () => assertEqual(reducer(empty, { type: 'add', item: 'a' }).items, ['a']));
      test('remove', () => {
        let s = reducer(empty, { type: 'add', item: 'a' });
        s = reducer(s, { type: 'add', item: 'b' });
        assertEqual(reducer(s, { type: 'remove', index: 0 }).items, ['b']);
      });
      test('undo', () => {
        let s = reducer(empty, { type: 'add', item: 'a' });
        s = reducer(s, { type: 'add', item: 'b' });
        s = reducer(s, { type: 'undo' });
        assertEqual(s.items, ['a']);
        s = reducer(s, { type: 'undo' });
        assertEqual(s.items, []);
      });
      test('undo with no history returns the same state', () => assert(reducer(empty, { type: 'undo' }) === empty, 'Return the same object.'));
      test('unknown actions return the same state', () => assert(reducer(empty, { type: 'nope' }) === empty, 'Return the same object.'));
    `,
    stretch: ['Add <code>redo</code> with a second "future" stack.']
  },
  quiz: [
    { q: 'Which method does NOT change the original array?', options: ['sort()', 'reverse()', 'toSorted()', 'splice()'], answer: 2, explain: 'toSorted returns a sorted copy.' },
    { q: 'What does <code>[1, 2, 3].with(0, 9)</code> return?', options: ['[9, 2, 3] (a new array)', '[1, 2, 3]', 'It changes the original to [9, 2, 3]', '9'], answer: 0, explain: 'with() is the copying version of arr[i] = x.' },
    { q: 'What is structural sharing?', options: ['Sharing state between tabs', 'Reusing unchanged parts of data in a new version', 'Deep cloning', 'Freezing objects'], answer: 1, explain: 'Only the changed path is copied.' },
    { q: 'After an immutable update, how can you tell whether a part changed?', options: ['Deep compare everything', 'Check with === against the old version', 'You can not', 'Use JSON.stringify'], answer: 1, explain: 'Changed parts are new objects.' }
  ]
});

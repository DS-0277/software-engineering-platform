window.LESSONS.push({
  id: 'copying-data',
  title: 'Copying & Comparing Data',
  summary: 'References versus values, shallow and deep copies, structuredClone, comparing objects, and freezing data so nobody changes it by accident.',
  sections: [
    {
      heading: 'Values and references',
      html: `
        <p>Primitives (numbers, strings, booleans, null, undefined, bigint, symbol) are stored <b>by value</b>: copying one gives you a separate value. Objects (including arrays, Maps, dates and functions) are stored <b>by reference</b>: a variable holds an arrow to the object, and copying the variable copies the arrow, not the object.</p>
        <p>This explains two everyday surprises: changing a "copy" changes the original, and two objects with the same contents are not <code>===</code>.</p>`,
      examples: [
        {
          code: `let a = 5;
let b = a;
b++;
console.log(a, b);           // 5 6: separate values

const list = [1, 2];
const alias = list;
alias.push(3);
console.log(list);           // [1, 2, 3]: one array, two names

console.log([1, 2] === [1, 2]);   // false: two different arrays
console.log(list === alias);      // true: the same array`
        }
      ]
    },
    {
      heading: 'Shallow copies',
      html: `
        <p>A <b>shallow copy</b> makes a new outer object or array, but the values inside are copied as they are. Nested objects are still <b>shared</b>. Common ways:</p>
        <ul>
          <li>Arrays: <code>[...arr]</code>, <code>arr.slice()</code>, <code>Array.from(arr)</code></li>
          <li>Objects: <code>{ ...obj }</code>, <code>Object.assign({}, obj)</code></li>
        </ul>
        <p>Shallow copies are fast and are exactly right when the data is flat (only primitives inside).</p>`,
      examples: [
        {
          code: `const user = { name: "Ada", tags: ["admin"] };
const copy = { ...user };

copy.name = "Bo";            // fine: name is a primitive
copy.tags.push("editor");    // oops: tags is shared!

console.log(user.name, user.tags);   // Ada [ 'admin', 'editor' ]`
        }
      ]
    },
    {
      heading: 'Deep copies with structuredClone',
      html: `
        <p>A <b>deep copy</b> copies everything, all the way down, so nothing is shared. The built-in <code>structuredClone(value)</code> does this properly. It handles nested objects and arrays, Dates, Maps, Sets and even circular references.</p>
        <p>Limits: it can not copy functions or class methods (class instances come back as plain objects), and it is slower than a shallow copy, so use it only when you need independence.</p>
        <p>The old trick <code>JSON.parse(JSON.stringify(x))</code> also deep-copies, but it turns Dates into strings and drops <code>undefined</code>, functions, Maps and Sets.</p>`,
      examples: [
        {
          code: `const original = { name: "Ada", born: new Date("1815-12-10"), tags: ["math"], meta: { level: 1 } };
const deep = structuredClone(original);
deep.tags.push("poetry");
deep.meta.level = 99;
console.log(original.tags, original.meta.level);   // untouched
console.log(deep.born instanceof Date);            // true

const viaJson = JSON.parse(JSON.stringify(original));
console.log(typeof viaJson.born);                  // "string": the Date was lost`
        }
      ]
    },
    {
      heading: 'Comparing objects',
      html: `
        <p><code>===</code> on objects asks "is this the <b>same</b> object?", not "do they look the same?". To compare contents you have to look inside. For flat objects, compare each key; for nested data, write a recursive <code>deepEqual</code> (you will in the exercises).</p>
        <p><code>Object.is(a, b)</code> is like <code>===</code> but treats <code>NaN</code> as equal to itself and <code>0</code> and <code>-0</code> as different. Maps and Sets use the same idea ("SameValueZero") to find keys.</p>`,
      examples: [
        {
          code: `function shallowEqual(a, b) {
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.is(a[k], b[k]));
}
console.log(shallowEqual({ x: 1, y: 2 }, { y: 2, x: 1 }));   // true
console.log(shallowEqual({ x: [1] }, { x: [1] }));           // false: two different arrays
console.log(Object.is(NaN, NaN), NaN === NaN);                // true false`
        }
      ]
    },
    {
      heading: 'Freezing data',
      html: `
        <p><code>Object.freeze(obj)</code> makes an object read-only: properties can not be added, removed or changed. In normal scripts the change is silently ignored; in strict mode (modules and classes) it throws a TypeError. Freezing is <b>shallow</b> too: nested objects are still changeable unless you freeze them as well.</p>
        <p>Freezing is handy for constants and configuration that must never change.</p>`,
      examples: [
        {
          code: `const CONFIG = Object.freeze({ apiUrl: "/api", limits: { perPage: 20 } });
CONFIG.apiUrl = "/hacked";        // ignored
CONFIG.limits.perPage = 1000;     // allowed: limits itself is not frozen
console.log(CONFIG.apiUrl, CONFIG.limits.perPage, Object.isFrozen(CONFIG));`
        }
      ],
      tip: 'Many bugs vanish if you treat data as read-only: instead of changing an object, make a new one with the change. The Immutable Data lesson later builds on this.'
    }
  ],
  exercises: [
    {
      id: 'copy-add-tag',
      title: 'Add a tag without changing the original',
      instructions: `<p>Write <code>withTag(user, tag)</code> that returns a <b>new</b> user object with <code>tag</code> added to its <code>tags</code> array. The original user and its array must not change.</p>`,
      starter: `function withTag(user, tag) {

}`,
      hint: 'return { ...user, tags: [...user.tags, tag] }; Both the object and the array must be new.',
      solution: `function withTag(user, tag) {
  return { ...user, tags: [...user.tags, tag] };
}`,
      tests: `
        test('adds the tag', () => assertEqual(withTag({ name: 'Ada', tags: ['a'] }, 'b'), { name: 'Ada', tags: ['a', 'b'] }));
        test('original user is unchanged', () => { const u = { name: 'Ada', tags: ['a'] }; withTag(u, 'b'); assertEqual(u.tags, ['a']); });
        test('a new array is used', () => { const u = { name: 'Ada', tags: ['a'] }; assert(withTag(u, 'b').tags !== u.tags, 'Make a new tags array.'); });
      `
    },
    {
      id: 'copy-deep-equal',
      title: 'Deep equality',
      instructions: `<p>Write <code>deepEqual(a, b)</code> that returns <code>true</code> when two values have the same contents. Handle primitives (use <code>Object.is</code>), arrays and plain objects, nested to any depth.</p>`,
      starter: `function deepEqual(a, b) {

}`,
      hint: 'If Object.is(a, b) return true. If either is not an object (or is null), return false. If one is an array and the other is not, false. Compare key counts, then every key with deepEqual recursively.',
      solution: `function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
}`,
      tests: `
        test('primitives', () => { assertEqual(deepEqual(1, 1), true); assertEqual(deepEqual('a', 'b'), false); assertEqual(deepEqual(NaN, NaN), true); });
        test('nested objects', () => assertEqual(deepEqual({ a: { b: [1, 2] } }, { a: { b: [1, 2] } }), true));
        test('different nested values', () => assertEqual(deepEqual({ a: { b: [1, 2] } }, { a: { b: [1, 3] } }), false));
        test('array vs object', () => assertEqual(deepEqual([1], { 0: 1 }), false));
        test('extra keys', () => assertEqual(deepEqual({ a: 1 }, { a: 1, b: 2 }), false));
        test('null', () => { assertEqual(deepEqual(null, {}), false); assertEqual(deepEqual(null, null), true); });
      `
    },
    {
      id: 'copy-clone',
      title: 'Safe settings copy',
      instructions: `<p>Write <code>customize(defaults, changes)</code>. It returns a deep copy of <code>defaults</code> with each top-level key from <code>changes</code> applied. Changing the result (even deep inside) must never affect <code>defaults</code>.</p>`,
      starter: `function customize(defaults, changes) {

}`,
      hint: 'const copy = structuredClone(defaults); return Object.assign(copy, structuredClone(changes));',
      solution: `function customize(defaults, changes) {
  return Object.assign(structuredClone(defaults), structuredClone(changes));
}`,
      tests: `
        const DEFAULTS = { theme: 'light', layout: { columns: 2, sidebar: true } };
        test('applies changes', () => assertEqual(customize(DEFAULTS, { theme: 'dark' }), { theme: 'dark', layout: { columns: 2, sidebar: true } }));
        test('deep changes do not leak into defaults', () => {
          const mine = customize(DEFAULTS, {});
          mine.layout.columns = 5;
          assertEqual(DEFAULTS.layout.columns, 2);
        });
      `
    }
  ],
  mistakes: [
    'Thinking <code>const copy = original</code> makes a copy. It makes a second name for the same object.',
    'Using a shallow copy for nested data and then changing something nested.',
    'Comparing arrays or objects with <code>===</code> and expecting a content check.',
    'Expecting <code>Object.freeze</code> to freeze nested objects too.'
  ],
  recap: [
    'Primitives are copied by value; objects are shared by reference.',
    'Spread and <code>slice</code> make shallow copies: new outside, shared inside.',
    '<code>structuredClone</code> makes a real deep copy (not functions or class methods).',
    '<code>===</code> on objects checks identity; compare contents yourself (deepEqual).',
    '<code>Object.freeze</code> makes an object read-only, but only one level deep.'
  ],
  project: {
    id: 'copy-project',
    title: 'Project: Undo for a drawing app',
    instructions: `<p>Build <code>createHistory(initial)</code> for a drawing app whose state is a nested object like <code>{ shapes: [{ type: "circle", x: 1 }] }</code>. It returns an object with:</p>
      <ul>
        <li><code>current()</code>: a deep copy of the current state (so callers can not change history by accident).</li>
        <li><code>update(fn)</code>: <code>fn</code> receives a deep copy of the current state, changes it, and the result becomes the new state (save the old one).</li>
        <li><code>undo()</code>: go back one step (do nothing if there is nothing to undo).</li>
        <li><code>size()</code>: how many states are stored (including the current one).</li>
      </ul>`,
    starter: `function createHistory(initial) {

}`,
    hint: 'Keep const states = [structuredClone(initial)]. current() returns structuredClone(states[states.length - 1]). update(fn): const draft = this.current(); fn(draft); states.push(draft).',
    solution: `function createHistory(initial) {
  const states = [structuredClone(initial)];
  return {
    current() { return structuredClone(states[states.length - 1]); },
    update(fn) {
      const draft = structuredClone(states[states.length - 1]);
      fn(draft);
      states.push(draft);
    },
    undo() { if (states.length > 1) states.pop(); },
    size() { return states.length; }
  };
}`,
    tests: `
      test('update and undo', () => {
        const h = createHistory({ shapes: [] });
        h.update((s) => s.shapes.push({ type: 'circle' }));
        h.update((s) => s.shapes.push({ type: 'square' }));
        assertEqual(h.current().shapes.length, 2);
        h.undo();
        assertEqual(h.current(), { shapes: [{ type: 'circle' }] });
        assertEqual(h.size(), 2);
      });
      test('undo at the start does nothing', () => { const h = createHistory({ n: 1 }); h.undo(); assertEqual(h.current(), { n: 1 }); });
      test('changing current() does not change history', () => {
        const h = createHistory({ shapes: [] });
        h.current().shapes.push('sneaky');
        assertEqual(h.current().shapes, []);
      });
      test('initial object is not shared', () => { const start = { list: [1] }; const h = createHistory(start); start.list.push(2); assertEqual(h.current().list, [1]); });
    `,
    stretch: ['Add <code>redo()</code>.', 'Limit the history to the last 50 states.']
  },
  quiz: [
    { q: 'After <code>const b = a;</code> where a is an array, what is <code>a === b</code>?', options: ['true', 'false', 'It depends on the contents', 'An error'], answer: 0, explain: 'They point at the same array.' },
    { q: 'Which makes a deep copy?', options: ['{ ...obj }', 'arr.slice()', 'structuredClone(obj)', 'Object.assign({}, obj)'], answer: 2, explain: 'The others are shallow.' },
    { q: 'What does <code>[1] === [1]</code> give?', options: ['true', 'false', 'undefined', 'An error'], answer: 1, explain: 'Two separate arrays are never ===.' },
    { q: 'What does JSON.parse(JSON.stringify(x)) do to a Date inside x?', options: ['Keeps it as a Date', 'Turns it into a string', 'Removes it', 'Throws'], answer: 1, explain: 'JSON has no Date type.' },
    { q: 'Is <code>Object.freeze</code> deep?', options: ['Yes', 'No, only the top level is frozen', 'Only for arrays', 'Only in strict mode'], answer: 1, explain: 'Nested objects stay changeable.' }
  ]
});

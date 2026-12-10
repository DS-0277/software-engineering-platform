window.LESSONS.push({
  id: 'metaprogramming',
  title: 'Symbols, Proxy & Reflect',
  summary: 'Advanced tools to control how objects behave: hidden keys, watching reads and writes, and more.',
  sections: [
    {
      heading: 'Symbols: unique keys',
      html: `
        <p>A <b>Symbol</b> is a value that is <b>always unique</b>, even if two have the same description. They are mostly used as <b>object keys</b> that can never clash with other keys, and they do not show up in normal loops or in <code>JSON.stringify</code>.</p>
        <p>JavaScript also has built-in <b>well-known symbols</b> that let you customize behavior, such as <code>Symbol.iterator</code> (you met it with iterators) and <code>Symbol.toPrimitive</code>.</p>`,
      examples: [
        {
          code: `const id = Symbol("id");
const other = Symbol("id");
console.log(id === other);          // false: always unique

const user = { name: "Ada", [id]: 123 };
console.log(Object.keys(user));     // ["name"]  (symbol is hidden)
console.log(JSON.stringify(user));  // {"name":"Ada"}
console.log(user[id]);              // 123

const money = {
  amount: 5,
  [Symbol.toPrimitive](hint) {
    return hint === "string" ? "$" + this.amount : this.amount;
  }
};
console.log(money * 2);      // 10
console.log(\`\${money}\`);   // "$5"`
        }
      ]
    },
    {
      heading: 'Property descriptors',
      html: `
        <p>Every property has hidden settings: is it <code>writable</code>, <code>enumerable</code> (shows in loops), and <code>configurable</code> (can be deleted or redefined)? <code>Object.defineProperty</code> lets you set them. This is how read-only properties and getters are made.</p>`,
      examples: [
        {
          code: `const account = {};
Object.defineProperty(account, "id", {
  value: 42,
  writable: false,        // cannot be changed
  enumerable: true
});

account.id = 99;          // silently ignored (an error in strict mode)
console.log(account.id);  // 42

console.log(Object.getOwnPropertyDescriptor(account, "id"));

const frozen = Object.freeze({ a: 1 });
frozen.a = 2;
console.log(frozen.a);    // 1`
        }
      ]
    },
    {
      heading: 'Proxy: intercept anything',
      html: `
        <p>A <b>Proxy</b> wraps an object and lets you run your own code when someone <b>reads</b>, <b>writes</b>, <b>deletes</b>, or checks a property. You describe the interceptions in a <b>handler</b> object with "traps" like <code>get</code> and <code>set</code>.</p>
        <p>It is the engine behind reactive frameworks (such as Vue), validation, logging, and default values.</p>`,
      examples: [
        {
          code: `const target = { name: "Ada" };

const logged = new Proxy(target, {
  get(obj, key) {
    console.log("reading", String(key));
    return obj[key];
  },
  set(obj, key, value) {
    console.log("writing", key, "=", value);
    obj[key] = value;
    return true;               // tell JavaScript the write worked
  }
});

logged.name;                    // reading name
logged.age = 36;                // writing age = 36
console.log(target);            // the real object changed too`
        }
      ]
    },
    {
      heading: 'Reflect and a validating proxy',
      html: `
        <p><code>Reflect</code> has a method for every basic operation (<code>Reflect.get</code>, <code>Reflect.set</code>, <code>Reflect.has</code>...). Inside traps it is the recommended way to do the default behavior.</p>`,
      examples: [
        {
          code: `function validated(target) {
  return new Proxy(target, {
    set(obj, key, value) {
      if (key === "age" && (typeof value !== "number" || value < 0)) {
        throw new TypeError("age must be a positive number");
      }
      return Reflect.set(obj, key, value);
    }
  });
}

const person = validated({});
person.age = 30;
console.log(person.age);

try {
  person.age = -5;
} catch (error) {
  console.log("Blocked:", error.message);
}

// a proxy with default values
const withDefault = new Proxy({}, { get: (obj, key) => (key in obj ? obj[key] : 0) });
withDefault.apples++;
console.log(withDefault.apples, withDefault.pears);`
        }
      ]
    },
    {
      heading: 'WeakMap and when to be careful',
      html: `
        <p>A <b>WeakMap</b> is like a Map, but its keys must be objects and it does <b>not stop them from being cleaned up</b> by the garbage collector. It is perfect for attaching private data to objects without memory leaks. <code>WeakSet</code> and <code>WeakRef</code> follow the same idea.</p>
        <p>Metaprogramming is powerful but can make code surprising. Use it for libraries and special tools, not for everyday logic.</p>`,
      examples: [
        {
          code: `const secrets = new WeakMap();

class Vault {
  constructor(code) {
    secrets.set(this, code);       // private data tied to this object
  }
  check(guess) {
    return secrets.get(this) === guess;
  }
}

const v = new Vault("1234");
console.log(v.check("1234"), v.check("0000"));
console.log(Object.keys(v));       // [] : nothing visible`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'mp-symbol',
      title: 'Hidden key',
      instructions: `<p>Finish <code>tag(obj, label)</code>. It returns a <b>new object</b> that is a copy of <code>obj</code> plus a hidden property under the symbol key <code>LABEL</code> holding <code>label</code>. Also finish <code>labelOf(obj)</code> that reads it. The label must not show up in <code>Object.keys</code> or <code>JSON.stringify</code>.</p>`,
      starter: `const LABEL = Symbol("label");

function tag(obj, label) {

}

function labelOf(obj) {

}`,
      hint: 'return { ...obj, [LABEL]: label }; and in labelOf: return obj[LABEL];',
      solution: `const LABEL = Symbol("label");

function tag(obj, label) {
  return { ...obj, [LABEL]: label };
}

function labelOf(obj) {
  return obj[LABEL];
}`,
      tests: `
        test('labelOf reads the label', () => assertEqual(labelOf(tag({ a: 1 }, 'hello')), 'hello'));
        test('the label is hidden from keys', () => assertEqual(Object.keys(tag({ a: 1 }, 'x')), ['a']));
        test('the label is hidden from JSON', () => assertEqual(JSON.stringify(tag({ a: 1 }, 'x')), '{"a":1}'));
        test('the original is unchanged', () => { const o = { a: 1 }; tag(o, 'x'); assertEqual(labelOf(o), undefined); });
      `
    },
    {
      id: 'mp-readonly',
      title: 'Read-only object',
      instructions: `<p>Finish <code>readOnly(target)</code>. Return a <b>Proxy</b> of <code>target</code> where reading works normally, but any attempt to <b>set</b> or <b>delete</b> a property throws an <code>Error</code> with the message <code>"Read-only"</code>.</p>`,
      starter: `function readOnly(target) {

}`,
      hint: 'new Proxy(target, { set() { throw new Error("Read-only"); }, deleteProperty() { throw new Error("Read-only"); } })',
      solution: `function readOnly(target) {
  return new Proxy(target, {
    set() {
      throw new Error("Read-only");
    },
    deleteProperty() {
      throw new Error("Read-only");
    }
  });
}`,
      tests: `
        test('reading works', () => assertEqual(readOnly({ a: 1 }).a, 1));
        test('writing throws', () => assertThrows(() => { readOnly({ a: 1 }).a = 2; }, 'Read-only'));
        test('adding throws', () => assertThrows(() => { readOnly({}).b = 2; }, 'Read-only'));
        test('deleting throws', () => assertThrows(() => { delete readOnly({ a: 1 }).a; }, 'Read-only'));
        test('uses a Proxy', () => assert(source.includes('Proxy'), 'Use new Proxy(...).'));
      `
    },
    {
      id: 'mp-default',
      title: 'Default values',
      instructions: `<p>Finish <code>withDefaults(target, defaults)</code>. Return a Proxy of <code>target</code> where reading a property the target does not have gives the matching value from <code>defaults</code> (and <code>undefined</code> if neither has it). Do not change <code>target</code>.</p>`,
      starter: `function withDefaults(target, defaults) {

}`,
      hint: 'new Proxy(target, { get(obj, key) { return key in obj ? obj[key] : defaults[key]; } })',
      solution: `function withDefaults(target, defaults) {
  return new Proxy(target, {
    get(obj, key) {
      return key in obj ? obj[key] : defaults[key];
    }
  });
}`,
      tests: `
        test('uses a real value when present', () => assertEqual(withDefaults({ a: 1 }, { a: 9 }).a, 1));
        test('falls back to the default', () => assertEqual(withDefaults({}, { color: 'blue' }).color, 'blue'));
        test('unknown keys are undefined', () => assertEqual(withDefaults({}, {}).nothing, undefined));
        test('falsy real values are kept', () => assertEqual(withDefaults({ n: 0 }, { n: 5 }).n, 0));
        test('the target is not changed', () => { const t = {}; withDefaults(t, { a: 1 }).a; assertEqual(t, {}); });
      `
    },
    {
      id: 'mp-observe',
      title: 'Watch for changes',
      instructions: `<p>Finish <code>observe(target, onChange)</code>. Return a Proxy of <code>target</code> that works normally, but every time a property is <b>set</b>, it calls <code>onChange(key, newValue, oldValue)</code> <b>after</b> making the change. (This is the idea behind reactive frameworks.) Use <code>Reflect.set</code>.</p>`,
      starter: `function observe(target, onChange) {

}`,
      hint: 'set(obj, key, value) { const old = obj[key]; const ok = Reflect.set(obj, key, value); onChange(key, value, old); return ok; }',
      solution: `function observe(target, onChange) {
  return new Proxy(target, {
    set(obj, key, value) {
      const oldValue = obj[key];
      const ok = Reflect.set(obj, key, value);
      onChange(key, value, oldValue);
      return ok;
    }
  });
}`,
      tests: `
        test('reports changes', () => {
          const log = []; const o = observe({ n: 1 }, (k, v, old) => log.push([k, v, old]));
          o.n = 2; o.m = 'x';
          assertEqual(log, [['n', 2, 1], ['m', 'x', undefined]]);
        });
        test('the change is applied before the callback', () => {
          let seen; const o = observe({ n: 1 }, () => { seen = o.n; });
          o.n = 5;
          assertEqual(seen, 5);
        });
        test('the target changes too', () => { const t = { a: 1 }; observe(t, () => {}).a = 2; assertEqual(t.a, 2); });
        test('reading does not call the callback', () => { let calls = 0; const o = observe({ a: 1 }, () => calls++); o.a; assertEqual(calls, 0); });
      `
    }
  ],
  mistakes: [
    'Forgetting to <code>return true</code> from a <code>set</code> trap. In strict mode that throws an error.',
    'Expecting symbol keys to show in <code>Object.keys</code>, <code>for...in</code> or <code>JSON.stringify</code>. They are hidden on purpose.',
    'Using a Proxy where a simple function or class would do. Proxies are harder to debug and a little slower.'
  ],
  recap: [
    '<b>Symbols</b> are unique keys, hidden from normal loops and JSON. Well-known ones (<code>Symbol.iterator</code>, <code>Symbol.toPrimitive</code>) customize behavior.',
    '<code>Object.defineProperty</code> controls <code>writable</code>, <code>enumerable</code> and <code>configurable</code>. <code>Object.freeze</code> stops changes.',
    '<b>Proxy</b> + <b>Reflect</b> let you intercept reads, writes, deletes and more. <b>WeakMap</b> attaches private data to objects without leaks.'
  ],
  quiz: [
    {
      q: 'What does <code>Symbol("a") === Symbol("a")</code> give?',
      options: ['true', 'false', 'undefined', 'An error'],
      answer: 1,
      explain: 'Every Symbol is unique, even when the descriptions match.'
    },
    {
      q: 'Which Proxy trap runs when you read <code>proxy.name</code>?',
      options: ['read', 'get', 'has', 'fetch'],
      answer: 1,
      explain: 'The get trap handles property reads. set handles writes.'
    },
    {
      q: 'What does a WeakMap allow that a normal Map does not?',
      options: ['Using text keys', 'Its object keys can still be garbage collected', 'Storing functions', 'Sorting'],
      answer: 1,
      explain: 'A WeakMap does not keep its key objects alive, so there are no memory leaks when those objects are no longer used.'
    },
    {
      q: 'Which tool lets you make a property read-only?',
      options: ['Object.defineProperty with writable: false', 'Object.keys', 'Array.from', 'JSON.parse'],
      answer: 0,
      explain: 'The writable setting in a property descriptor controls whether the value can be changed.'
    }
  ],
  project: {
    id: 'metaprogramming-project',
    title: 'Project: Tiny reactive store',
    instructions: `<p>Build a mini version of what frameworks like Vue do: a <b>store</b> that tells you when its data changes.</p>
      <p>Write <code>createStore(initial)</code> returning an object with:</p>
      <ul>
        <li><code>state</code>: a Proxy of a <b>copy</b> of <code>initial</code>. Setting a property that has a <b>different value</b> than before updates it and notifies subscribers. Setting the same value does nothing. Setting a property whose key name starts with <code>"_"</code> throws <code>Error("Private property")</code> (reading it is allowed).</li>
        <li><code>subscribe(fn)</code>: registers <code>fn(key, newValue, oldValue)</code>. Returns an <b>unsubscribe</b> function.</li>
        <li><code>history</code>: an array that records each change as <code>{ key, from, to }</code> in order.</li>
      </ul>`,
    starter: `function createStore(initial) {

}`,
    hint: 'Keep const listeners = new Set() and const history = []. In the set trap: if (key.startsWith("_")) throw..., compare with the old value, then Reflect.set, push history, and call every listener. subscribe adds to the Set and returns () => listeners.delete(fn).',
    solution: `function createStore(initial) {
  const listeners = new Set();
  const history = [];

  const state = new Proxy({ ...initial }, {
    set(obj, key, value) {
      if (typeof key === "string" && key.startsWith("_")) {
        throw new Error("Private property");
      }
      const oldValue = obj[key];
      if (oldValue === value) return true;
      Reflect.set(obj, key, value);
      history.push({ key, from: oldValue, to: value });
      for (const fn of listeners) {
        fn(key, value, oldValue);
      }
      return true;
    }
  });

  return {
    state,
    history,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };
}`,
    tests: `
      test('state starts as a copy of initial', () => { const init = { count: 1 }; const s = createStore(init); assertEqual(s.state.count, 1); s.state.count = 2; assertEqual(init.count, 1); });
      test('subscribers are notified', () => { const s = createStore({ count: 0 }); const log = []; s.subscribe((k, v, o) => log.push([k, v, o])); s.state.count = 5; assertEqual(log, [['count', 5, 0]]); });
      test('setting the same value does nothing', () => { const s = createStore({ n: 1 }); let calls = 0; s.subscribe(() => calls++); s.state.n = 1; assertEqual([calls, s.history.length], [0, 0]); });
      test('new properties are reported with an undefined old value', () => { const s = createStore({}); const log = []; s.subscribe((k, v, o) => log.push([k, v, o])); s.state.a = 1; assertEqual(log, [['a', 1, undefined]]); });
      test('unsubscribe stops notifications', () => { const s = createStore({ n: 0 }); let calls = 0; const off = s.subscribe(() => calls++); s.state.n = 1; off(); s.state.n = 2; assertEqual(calls, 1); });
      test('history', () => { const s = createStore({ n: 0 }); s.state.n = 1; s.state.n = 2; s.state.m = 'x'; assertEqual(s.history, [{ key: 'n', from: 0, to: 1 }, { key: 'n', from: 1, to: 2 }, { key: 'm', from: undefined, to: 'x' }]); });
      test('private properties cannot be set', () => assertThrows(() => { createStore({}).state._secret = 1; }, 'Private property'));
      test('private properties can be read', () => assertEqual(createStore({ _id: 7 }).state._id, 7));
      test('several subscribers', () => { const s = createStore({ n: 0 }); let a = 0, b = 0; s.subscribe(() => a++); s.subscribe(() => b++); s.state.n = 1; assertEqual([a, b], [1, 1]); });
    `,
    stretch: [
      'Add a <code>deleteProperty</code> trap that also notifies subscribers.',
      'Add <code>undo()</code> that reverts the last change using the history.'
    ]
  }
});

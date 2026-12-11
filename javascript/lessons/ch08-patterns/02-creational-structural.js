window.LESSONS.push({
  id: 'creational-structural',
  title: 'Creational & Structural Patterns',
  summary: 'Patterns for creating objects (factory, builder, module singleton) and for fitting objects together (adapter, decorator, facade, proxy), written the JavaScript way.',
  sections: [
    {
      heading: 'Three families of patterns',
      html: `
        <p>The classic catalogue of design patterns sorts them into three families:</p>
        <table class="tbl">
          <tr><th>Family</th><th>Question it answers</th><th>Examples</th></tr>
          <tr><td><b>Creational</b></td><td>How do I make objects?</td><td>Factory, Builder, Singleton</td></tr>
          <tr><td><b>Structural</b></td><td>How do I fit objects together?</td><td>Adapter, Decorator, Facade, Proxy</td></tr>
          <tr><td><b>Behavioral</b></td><td>How do objects talk and share work?</td><td>Observer, Strategy, Command, State (next lesson)</td></tr>
        </table>
        <p>Many patterns were invented for languages with only classes. JavaScript has first-class functions, closures and object literals, so most patterns become <b>much shorter</b> here. Learn the idea and the name, then write the simplest JavaScript that does the job.</p>`
    },
    {
      heading: 'Factory and Builder',
      html: `
        <p>A <b>factory</b> is a function that creates and returns objects, so callers do not need to know which class or which setup is involved. You saw a simple one earlier; a common upgrade is a <b>registry</b> so new kinds can be added without editing the factory.</p>
        <p>A <b>builder</b> creates a complicated object step by step, usually with chainable methods that each return <code>this</code>, and a final <code>build()</code>. It shines when there are many optional parts.</p>`,
      examples: [
        {
          code: `// Factory with a registry: add new kinds without editing createNotifier
const notifiers = {
  email: (to) => ({ send: (msg) => "email to " + to + ": " + msg }),
  sms: (to) => ({ send: (msg) => "sms to " + to + ": " + msg.slice(0, 20) })
};
function createNotifier(kind, to) {
  const make = notifiers[kind];
  if (!make) throw new Error("Unknown notifier: " + kind);
  return make(to);
}
console.log(createNotifier("sms", "+44 7700").send("Your order has shipped today!"));

// Builder: chain optional parts, then build
class RequestBuilder {
  #req = { method: "GET", headers: {} };
  url(u) { this.#req.url = u; return this; }
  method(m) { this.#req.method = m; return this; }
  header(k, v) { this.#req.headers[k] = v; return this; }
  json(body) { this.#req.body = JSON.stringify(body); return this.header("Content-Type", "application/json"); }
  build() {
    if (!this.#req.url) throw new Error("url is required");
    return structuredClone(this.#req);
  }
}
console.log(new RequestBuilder().url("/api/items").method("POST").json({ name: "pen" }).build());`
        }
      ]
    },
    {
      heading: 'Singleton: just use a module',
      html: `
        <p>A <b>singleton</b> is a thing with exactly one instance, shared by everyone: an app's settings, a logger, a database connection.</p>
        <p>In JavaScript, a <b>module</b> already gives you this. A module's top-level code runs once, and every file that imports it gets the <b>same</b> object. No special pattern needed.</p>
        <p>Be careful with singletons: shared mutable state makes code harder to test, because one test can leave changes behind for the next. Prefer passing things in (dependency injection) when you can.</p>`,
      examples: [
        {
          caption: 'What "settings.js" would look like (a module is a singleton):',
          noRun: true,
          code: `// settings.js
const settings = { theme: "light", language: "en" };
export function get(key) { return settings[key]; }
export function set(key, value) { settings[key] = value; }

// any other file
import { get, set } from "./settings.js";   // the same object everywhere`
        }
      ]
    },
    {
      heading: 'Adapter and Facade',
      html: `
        <p>An <b>adapter</b> makes something with the wrong shape fit the shape your code expects, like a travel plug adapter. Typical use: wrapping a third-party library or an old API so the rest of your code does not care which one is underneath.</p>
        <p>A <b>facade</b> puts one simple front on a complicated set of parts. Callers call one function; the facade does the five steps behind it.</p>`,
      examples: [
        {
          code: `// Two weather services with different shapes
const serviceA = { getTemp: (city) => ({ celsius: 21, place: city }) };
const serviceB = { fetchWeather: (q) => ({ data: { tempF: 70, name: q } }) };

// Adapters give both the shape our app expects: { city, tempC }
const fromA = (city) => { const r = serviceA.getTemp(city); return { city: r.place, tempC: r.celsius }; };
const fromB = (city) => { const r = serviceB.fetchWeather(city).data; return { city: r.name, tempC: Math.round((r.tempF - 32) * 5 / 9) }; };
console.log(fromA("Oslo"), fromB("Lima"));

// Facade: one call hides several steps
function checkout(cart) {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = Math.round(total * 0.2 * 100) / 100;
  const receipt = "Paid " + (total + tax).toFixed(2);
  return { total, tax, receipt };
}
console.log(checkout([{ price: 10, qty: 2 }, { price: 5, qty: 1 }]));`
        }
      ]
    },
    {
      heading: 'Decorator and Proxy',
      html: `
        <p>A <b>decorator</b> wraps something to <b>add behavior</b> without changing it: logging, timing, caching, retrying. In JavaScript the simplest decorator is a function that takes a function and returns a new one.</p>
        <p>A <b>proxy</b> stands in front of an object and <b>controls access</b> to it: validation, lazy loading, access checks, or counting. JavaScript has a built-in <code>Proxy</code> for objects (you met it in metaprogramming), but a plain wrapper object works too.</p>
        <p>The difference is intent: a decorator adds features, a proxy guards or controls the real thing. The code looks similar.</p>`,
      examples: [
        {
          code: `// Decorator: add logging to any function
function withLogging(fn) {
  return function (...args) {
    const result = fn.apply(this, args);
    console.log(fn.name + "(" + args.join(", ") + ") = " + result);
    return result;
  };
}
const add = withLogging(function add(a, b) { return a + b; });
add(2, 3);

// Proxy: refuse writes to a read-only config
const config = new Proxy({ apiUrl: "/api" }, {
  set() { throw new Error("config is read-only"); }
});
try { config.apiUrl = "evil"; } catch (e) { console.log(e.message); }`
        }
      ],
      tip: 'If you can describe a pattern in one sentence, the JavaScript version is usually one small function. Reach for classes and hierarchies only when the simple version stops being enough.'
    }
  ],
  exercises: [
    {
      id: 'pat-builder',
      title: 'A pizza builder',
      instructions: `<p>Finish <code>PizzaBuilder</code>: <code>size(s)</code>, <code>topping(t)</code> (can be called many times) and <code>extraCheese()</code> are chainable (they return <code>this</code>). <code>build()</code> returns <code>{ size, toppings, extraCheese }</code> and throws if no size was set. Defaults: no toppings, <code>extraCheese: false</code>.</p>`,
      starter: `class PizzaBuilder {
  size(s) {}
  topping(t) {}
  extraCheese() {}
  build() {}
}`,
      hint: 'Keep this.pizza = { toppings: [], extraCheese: false } in a constructor. Each method changes it and returns this. build() checks size, then returns a copy.',
      solution: `class PizzaBuilder {
  constructor() {
    this.pizza = { size: undefined, toppings: [], extraCheese: false };
  }
  size(s) { this.pizza.size = s; return this; }
  topping(t) { this.pizza.toppings.push(t); return this; }
  extraCheese() { this.pizza.extraCheese = true; return this; }
  build() {
    if (!this.pizza.size) throw new Error("size is required");
    return { size: this.pizza.size, toppings: [...this.pizza.toppings], extraCheese: this.pizza.extraCheese };
  }
}`,
      tests: `
        test('chains and builds', () => assertEqual(new PizzaBuilder().size('L').topping('ham').topping('olives').extraCheese().build(), { size: 'L', toppings: ['ham', 'olives'], extraCheese: true }));
        test('defaults', () => assertEqual(new PizzaBuilder().size('S').build(), { size: 'S', toppings: [], extraCheese: false }));
        test('size is required', () => assertThrows(() => new PizzaBuilder().topping('ham').build()));
      `
    },
    {
      id: 'pat-adapter',
      title: 'Adapt an old API',
      instructions: `<p>An old user service returns <code>{ first_name, last_name, mail, born }</code> where <code>born</code> is a string like <code>"1990-04-12"</code>. Write <code>adaptUser(old)</code> that returns the shape the new app expects: <code>{ name: "First Last", email, birthYear }</code> (a number).</p>`,
      starter: `function adaptUser(old) {

}`,
      hint: 'name: old.first_name + " " + old.last_name, email: old.mail, birthYear: Number(old.born.slice(0, 4))',
      solution: `function adaptUser(old) {
  return {
    name: old.first_name + " " + old.last_name,
    email: old.mail,
    birthYear: Number(old.born.slice(0, 4))
  };
}`,
      tests: `
        test('adapts', () => assertEqual(adaptUser({ first_name: 'Ada', last_name: 'Lovelace', mail: 'ada@example.com', born: '1815-12-10' }), { name: 'Ada Lovelace', email: 'ada@example.com', birthYear: 1815 }));
      `
    },
    {
      id: 'pat-decorator',
      title: 'A timing decorator',
      instructions: `<p>Write <code>withCallCount(fn)</code> that returns a wrapped function. The wrapper calls <code>fn</code> with the same arguments and returns its result, and it has a <code>calls</code> property counting how many times it was called.</p>`,
      starter: `function withCallCount(fn) {
  return fn;
}`,
      hint: 'const wrapped = (...args) => { wrapped.calls++; return fn(...args); }; wrapped.calls = 0; return wrapped;',
      solution: `function withCallCount(fn) {
  const wrapped = (...args) => {
    wrapped.calls++;
    return fn(...args);
  };
  wrapped.calls = 0;
  return wrapped;
}`,
      tests: `
        test('counts calls', () => { const f = withCallCount((a, b) => a * b); assertEqual(f.calls, 0); assertEqual(f(3, 4), 12); f(1, 1); assertEqual(f.calls, 2); });
        test('does not change the original', () => { const orig = (x) => x; withCallCount(orig); assertEqual(orig.calls, undefined); });
      `
    }
  ],
  mistakes: [
    'Copying class-heavy pattern code from other languages when a function would do.',
    'Using a singleton for state that tests need to reset.',
    'Letting an adapter leak: the rest of the code still uses the old shape somewhere.',
    'Wrapping functions in decorators and losing "this" (use fn.apply(this, args) for methods).'
  ],
  recap: [
    'Creational patterns make objects (factory, builder, singleton); structural patterns fit them together.',
    'A JavaScript module is already a singleton.',
    'Adapter changes the shape; facade simplifies many parts; decorator adds behavior; proxy controls access.',
    'In JavaScript, most patterns are a small function or an object literal.'
  ],
  project: {
    id: 'pat-cs-project',
    title: 'Project: A storage facade with adapters',
    instructions: `<p>Your app stores settings, sometimes in memory and sometimes in a "remote" store with a different API. Write:</p>
      <ul>
        <li><code>memoryAdapter()</code>: returns <code>{ read(key), write(key, value) }</code> backed by a Map.</li>
        <li><code>remoteAdapter(remote)</code>: wraps an object that has <code>getItem(key)</code> (returns a JSON string or <code>null</code>) and <code>setItem(key, string)</code>, giving the same <code>{ read, write }</code> shape. Store values as JSON.</li>
        <li><code>createSettings(adapter, defaults)</code>: a facade with <code>get(key)</code> (the stored value, or the default when nothing is stored) and <code>set(key, value)</code>.</li>
      </ul>`,
    starter: `function memoryAdapter() {

}

function remoteAdapter(remote) {

}

function createSettings(adapter, defaults) {

}`,
    hint: 'remoteAdapter.read: const s = remote.getItem(key); return s === null ? undefined : JSON.parse(s). createSettings.get: const v = adapter.read(key); return v === undefined ? defaults[key] : v.',
    solution: `function memoryAdapter() {
  const map = new Map();
  return {
    read: (key) => map.get(key),
    write: (key, value) => { map.set(key, value); }
  };
}

function remoteAdapter(remote) {
  return {
    read(key) {
      const s = remote.getItem(key);
      return s === null ? undefined : JSON.parse(s);
    },
    write(key, value) {
      remote.setItem(key, JSON.stringify(value));
    }
  };
}

function createSettings(adapter, defaults) {
  return {
    get(key) {
      const v = adapter.read(key);
      return v === undefined ? defaults[key] : v;
    },
    set(key, value) {
      adapter.write(key, value);
    }
  };
}`,
    tests: `
      const fakeRemote = () => { const data = {}; return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v; } }; };
      test('memory: defaults then stored values', () => { const s = createSettings(memoryAdapter(), { theme: 'light' }); assertEqual(s.get('theme'), 'light'); s.set('theme', 'dark'); assertEqual(s.get('theme'), 'dark'); });
      test('remote stores JSON', () => { const r = fakeRemote(); const s = createSettings(remoteAdapter(r), {}); s.set('size', { w: 3 }); assertEqual(r.data.size, '{"w":3}'); assertEqual(s.get('size'), { w: 3 }); });
      test('remote missing key uses default', () => { const s = createSettings(remoteAdapter(fakeRemote()), { lang: 'en' }); assertEqual(s.get('lang'), 'en'); });
      test('false and 0 are real values', () => { const s = createSettings(memoryAdapter(), { sound: true, volume: 5 }); s.set('sound', false); s.set('volume', 0); assertEqual(s.get('sound'), false); assertEqual(s.get('volume'), 0); });
    `,
    stretch: ['Add a decorator <code>withLogging(adapter)</code> that logs every read and write and returns the same shape.']
  },
  quiz: [
    { q: 'Which pattern gives an old API the shape your code expects?', options: ['Facade', 'Adapter', 'Singleton', 'Builder'], answer: 1, explain: 'Like a travel plug adapter.' },
    { q: 'The simplest singleton in JavaScript is...', options: ['A class with a static getInstance', 'A module that exports an object', 'A global variable', 'A Proxy'], answer: 1, explain: 'Module code runs once; everyone shares it.' },
    { q: 'A function that wraps another to add logging is a...', options: ['Decorator', 'Factory', 'Builder', 'Adapter'], answer: 0, explain: 'It adds behavior without changing the original.' },
    { q: 'A builder is most useful when...', options: ['An object has many optional parts', 'You need exactly one instance', 'You need to listen to events', 'Never'], answer: 0, explain: 'Step-by-step, readable construction.' }
  ]
});

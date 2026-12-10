window.LESSONS.push({
  id: 'patterns-performance',
  title: 'Design Patterns & Performance',
  summary: 'Proven ways to organize code, and how to make it fast without making it ugly.',
  sections: [
    {
      heading: 'What is a design pattern?',
      html: `
        <p>A <b>design pattern</b> is a named, proven solution to a problem that programmers meet again and again, like a recipe. Knowing the names helps you talk with other developers ("let's use an observer here") and recognize good structure in other people's code.</p>
        <p>You will meet four popular ones now: <b>Observer</b>, <b>Factory</b>, <b>Singleton</b> and <b>Strategy</b>.</p>`,
      examples: []
    },
    {
      heading: 'Observer and Factory',
      html: `
        <ul>
          <li><b>Observer</b> (also "pub/sub" or "event emitter"): one thing <b>announces</b> that something happened, and anyone interested <b>listens</b>. The two sides do not need to know each other. Browser events work this way.</li>
          <li><b>Factory:</b> a function that <b>creates objects</b> for you, hiding the details of how.</li>
        </ul>`,
      examples: [
        {
          code: `// Observer
function createEmitter() {
  const handlers = {};
  return {
    on(event, fn) { (handlers[event] ??= []).push(fn); },
    emit(event, data) { (handlers[event] ?? []).forEach((fn) => fn(data)); }
  };
}
const bus = createEmitter();
bus.on("login", (user) => console.log("Welcome", user));
bus.on("login", (user) => console.log("Logging:", user));
bus.emit("login", "Ada");

// Factory
function createShape(type, size) {
  switch (type) {
    case "square": return { type, area: size * size };
    case "circle": return { type, area: Math.round(Math.PI * size * size) };
    default: throw new Error("Unknown shape: " + type);
  }
}
console.log(createShape("square", 3), createShape("circle", 2));`
        }
      ]
    },
    {
      heading: 'Singleton and Strategy',
      html: `
        <ul>
          <li><b>Singleton:</b> only <b>one</b> instance ever exists (a settings object, a logger). In JavaScript a module that exports an object already behaves like one.</li>
          <li><b>Strategy:</b> pick <b>which algorithm</b> to use at runtime by passing in a function, instead of a huge <code>if/else</code>. Sorting with a compare function is a strategy!</li>
        </ul>`,
      examples: [
        {
          code: `// Singleton
const config = (() => {
  const settings = { theme: "light" };
  return { get: (k) => settings[k], set: (k, v) => { settings[k] = v; } };
})();
config.set("theme", "dark");
console.log(config.get("theme"));

// Strategy: look the behavior up instead of branching
const discounts = {
  none: (price) => price,
  student: (price) => price * 0.8,
  vip: (price) => price * 0.5
};
const priceFor = (type, price) => (discounts[type] ?? discounts.none)(price);
console.log(priceFor("student", 100), priceFor("vip", 100), priceFor("???", 100));`
        }
      ]
    },
    {
      heading: 'Performance: measure first',
      html: `
        <p>Rule number one: <b>do not guess, measure</b>. Premature optimization wastes time and makes code harder to read. When something is really slow:</p>
        <ul>
          <li>Time it with <code>performance.now()</code> (or <code>console.time</code>) and the browser's <b>Performance</b> tab.</li>
          <li>Choose the right data structure: finding an item in an <b>array</b> is slow for big lists (<code>O(n)</code>), but a <b>Set</b> or <b>Map</b> lookup is quick (<code>O(1)</code>).</li>
          <li>Avoid doing the same work twice: <b>cache</b> (memoize) results, move work out of loops.</li>
          <li>Do less in the browser: batch DOM updates, <b>debounce</b> and <b>throttle</b> events, load code lazily.</li>
        </ul>`,
      examples: [
        {
          code: `const ids = Array.from({ length: 20000 }, (_, i) => i);
const lookups = Array.from({ length: 2000 }, (_, i) => i * 10);

let t = performance.now();
let found = 0;
for (const n of lookups) if (ids.includes(n)) found++;       // scans the array
console.log("array includes found", found, "- slower");

const set = new Set(ids);                                     // build once
found = 0;
for (const n of lookups) if (set.has(n)) found++;            // instant lookup
console.log("set has found", found, "- much faster for big data");`
        }
      ]
    },
    {
      heading: 'Big-O in plain words, and clean-code habits',
      html: `
        <p><b>Big-O</b> describes how the work grows when the data grows:</p>
        <ul>
          <li><code>O(1)</code>: same effort however big (reading <code>arr[5]</code>, <code>map.get</code>)</li>
          <li><code>O(n)</code>: grows with the size (one loop over a list)</li>
          <li><code>O(n²)</code>: a loop inside a loop. Fine for 100 items, painful for 100,000</li>
        </ul>
        <p>Habits that keep code healthy: small functions with one job, clear names, avoid deep nesting (use early <code>return</code>), no "magic numbers" (name your constants), and write tests.</p>`,
      examples: [
        {
          code: `// Early return flattens the nesting
function discount(user) {
  if (!user) return 0;
  if (!user.active) return 0;
  if (user.years >= 5) return 20;
  return 10;
}
console.log(discount(null), discount({ active: true, years: 6 }), discount({ active: true, years: 1 }));

// Named constants instead of magic numbers
const MS_PER_DAY = 24 * 60 * 60 * 1000;
console.log(3 * MS_PER_DAY);`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'pp-strategy',
      title: 'Strategy lookup',
      instructions: `<p>Finish <code>shipping(method, weight)</code> using a lookup object of strategies instead of if/else: <code>"standard"</code> costs <code>5 + weight * 0.5</code>, <code>"express"</code> costs <code>15 + weight * 1</code>, and <code>"pickup"</code> is <code>0</code>. An unknown method throws <code>Error("Unknown method")</code>.</p>`,
      starter: `function shipping(method, weight) {

}`,
      hint: 'const strategies = { standard: (w) => 5 + w * 0.5, express: (w) => 15 + w, pickup: () => 0 }; if (!strategies[method]) throw ...; return strategies[method](weight);',
      solution: `function shipping(method, weight) {
  const strategies = {
    standard: (w) => 5 + w * 0.5,
    express: (w) => 15 + w,
    pickup: () => 0
  };
  if (!Object.hasOwn(strategies, method)) {
    throw new Error("Unknown method");
  }
  return strategies[method](weight);
}`,
      tests: `
        test('standard', () => assertEqual(shipping('standard', 10), 10));
        test('express', () => assertEqual(shipping('express', 10), 25));
        test('pickup', () => assertEqual(shipping('pickup', 99), 0));
        test('unknown', () => assertThrows(() => shipping('teleport', 1), 'Unknown method'));
        test('inherited names are not methods', () => assertThrows(() => shipping('toString', 1), 'Unknown method'));
        test('no if/else chain', () => assert(!/else\\s+if/.test(source), 'Use a lookup object instead of else if.'));
      `
    },
    {
      id: 'pp-factory',
      title: 'Employee factory',
      instructions: `<p>Finish <code>createEmployee(role, name)</code>. It returns an object <code>{ name, role, salary, describe() }</code>. The base salary depends on the role: <code>"dev"</code> 100, <code>"designer"</code> 90, <code>"manager"</code> 120. <code>describe()</code> returns <code>"NAME (ROLE) earns SALARY"</code>. An unknown role throws <code>Error("Unknown role: ROLE")</code>.</p>`,
      starter: `function createEmployee(role, name) {

}`,
      hint: 'const salaries = { dev: 100, designer: 90, manager: 120 }; check Object.hasOwn(salaries, role); return { name, role, salary, describe() { return ... } }',
      solution: `function createEmployee(role, name) {
  const salaries = { dev: 100, designer: 90, manager: 120 };
  if (!Object.hasOwn(salaries, role)) {
    throw new Error("Unknown role: " + role);
  }
  const salary = salaries[role];
  return {
    name,
    role,
    salary,
    describe() {
      return name + " (" + role + ") earns " + salary;
    }
  };
}`,
      tests: `
        test('creates a dev', () => { const e = createEmployee('dev', 'Ada'); assertEqual([e.name, e.role, e.salary], ['Ada', 'dev', 100]); });
        test('describe', () => assertEqual(createEmployee('manager', 'Bo').describe(), 'Bo (manager) earns 120'));
        test('designer salary', () => assertEqual(createEmployee('designer', 'Cy').salary, 90));
        test('unknown role', () => assertThrows(() => createEmployee('wizard', 'X'), 'Unknown role: wizard'));
      `
    },
    {
      id: 'pp-speed',
      title: 'Make it fast',
      instructions: `<p>Finish <code>commonItems(a, b)</code>. It returns the items that are in <b>both</b> arrays (no duplicates in the answer, in the order of <code>a</code>). The tests use big arrays, so a loop inside a loop (<code>O(n²)</code>) is too slow. Use a <code>Set</code> for quick lookups.</p>`,
      starter: `function commonItems(a, b) {

}`,
      hint: 'const inB = new Set(b); return [...new Set(a)].filter((x) => inB.has(x));',
      solution: `function commonItems(a, b) {
  const inB = new Set(b);
  return [...new Set(a)].filter((x) => inB.has(x));
}`,
      tests: `
        test('small example', () => assertEqual(commonItems([1, 2, 2, 3], [3, 2, 9]), [2, 3]));
        test('no overlap', () => assertEqual(commonItems([1], [2]), []));
        test('big arrays finish quickly', () => {
          const a = Array.from({ length: 100000 }, (_, i) => i);
          const b = Array.from({ length: 100000 }, (_, i) => i * 2);
          const start = performance.now();
          const result = commonItems(a, b);
          const ms = performance.now() - start;
          assertEqual(result.length, 50000);
          assert(ms < 1000, 'Too slow (' + Math.round(ms) + ' ms). Use a Set.');
        });
      `
    },
    {
      id: 'pp-memo',
      title: 'Cache the slow work',
      instructions: `<p>The function <code>slowSquare</code> is pretend-slow. Write <code>cached(fn)</code> that returns a version of <code>fn</code> (one argument) which remembers answers in a <code>Map</code> and calls <code>fn</code> only for new arguments. Also expose how many times the original ran as a property <code>calls</code> on the returned function (<code>fast.calls</code>).</p>`,
      starter: `function cached(fn) {

}`,
      hint: 'const cache = new Map(); function wrapper(x) { if (!cache.has(x)) { wrapper.calls++; cache.set(x, fn(x)); } return cache.get(x); } wrapper.calls = 0; return wrapper;',
      solution: `function cached(fn) {
  const cache = new Map();
  function wrapper(x) {
    if (!cache.has(x)) {
      wrapper.calls++;
      cache.set(x, fn(x));
    }
    return cache.get(x);
  }
  wrapper.calls = 0;
  return wrapper;
}`,
      tests: `
        test('returns the right answers', () => { const f = cached((n) => n * n); assertEqual([f(3), f(4), f(3)], [9, 16, 9]); });
        test('calls the function only once per argument', () => { const f = cached((n) => n + 1); f(1); f(1); f(1); f(2); assertEqual(f.calls, 2); });
        test('caches undefined results too', () => { let runs = 0; const f = cached(() => { runs++; }); f('a'); f('a'); assertEqual(runs, 1); });
      `
    }
  ],
  mistakes: [
    'Optimizing before measuring. Make it correct and clear first.',
    'Using <code>array.includes</code> or <code>find</code> inside a loop over big data. Build a Set or Map first.',
    'Using patterns where they are not needed. A simple function is often better than a pattern.',
    'Deeply nested <code>if</code> statements. Return early to keep the code flat.'
  ],
  recap: [
    'Patterns are named solutions: <b>Observer</b> (announce and listen), <b>Factory</b> (create objects), <b>Singleton</b> (one shared instance), <b>Strategy</b> (swap behavior with a function).',
    'Performance: <b>measure first</b>, pick the right data structure (Set/Map lookups are fast), cache repeated work, and avoid loops inside loops on big data.',
    'Big-O describes growth: <code>O(1)</code>, <code>O(n)</code>, <code>O(n²)</code>. Keep code clean: small functions, early returns, named constants.'
  ],
  quiz: [
    {
      q: 'Which pattern describes "announce an event and anyone interested can listen"?',
      options: ['Singleton', 'Observer', 'Factory', 'Strategy'],
      answer: 1,
      explain: 'Observer (pub/sub) connects an announcer with listeners that do not need to know each other.'
    },
    {
      q: 'What is the fastest way to check "is X in this big collection" many times?',
      options: ['array.includes in a loop', 'A Set with has()', 'Sorting every time', 'JSON.stringify and search'],
      answer: 1,
      explain: 'A Set lookup takes about the same time no matter how big the set is.'
    },
    {
      q: 'What should you do before optimizing code?',
      options: ['Rewrite it in another language', 'Measure where it is actually slow', 'Remove all comments', 'Add more loops'],
      answer: 1,
      explain: 'Measure first. The slow part is often not where you expect.'
    },
    {
      q: 'What is a loop inside a loop over the same list usually called?',
      options: ['O(1)', 'O(n)', 'O(n²)', 'O(log n)'],
      answer: 2,
      explain: 'The work grows with the square of the size, so it gets slow for big data.'
    }
  ],
  project: {
    id: 'patterns-performance-project',
    title: 'Project: Order pipeline',
    instructions: `<p>Combine several patterns in a small order-processing system.</p>
      <ol>
        <li><code>createBus()</code> (Observer): <code>on(event, fn)</code> returns an <b>unsubscribe</b> function, <code>emit(event, data)</code> calls the handlers and returns how many ran.</li>
        <li><code>pricing</code> (Strategy): an object of functions <code>(subtotal) =&gt; total</code> for <code>"regular"</code> (no change), <code>"member"</code> (10% off) and <code>"holiday"</code> (20% off, but never below 5 total). <code>priceOrder(items, plan)</code> adds up <code>price * qty</code> for the items, applies the plan (unknown plan throws <code>Error("Unknown plan")</code>), and rounds to 2 decimals.</li>
        <li><code>createOrderSystem(bus)</code> (Factory + Observer): returns <code>{ place(items, plan) }</code>. <code>place</code> creates an order <code>{ id, items, total, plan }</code> with ids <code>1, 2, 3...</code>, <b>emits</b> <code>"order"</code> with the order, and returns it. If pricing fails, emit <code>"error"</code> with the error message instead and rethrow.</li>
        <li><code>indexById(orders)</code> (Performance): returns a <code>Map</code> from id to order, so lookups are instant.</li>
      </ol>`,
    starter: `function createBus() {

}

const pricing = {

};

function priceOrder(items, plan) {

}

function createOrderSystem(bus) {

}

function indexById(orders) {

}`,
    hint: 'priceOrder: const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0); if (!Object.hasOwn(pricing, plan)) throw new Error("Unknown plan"); return Math.round(pricing[plan](subtotal) * 100) / 100;',
    solution: `function createBus() {
  const handlers = {};
  return {
    on(event, fn) {
      (handlers[event] ??= []).push(fn);
      return () => {
        handlers[event] = (handlers[event] ?? []).filter((h) => h !== fn);
      };
    },
    emit(event, data) {
      const list = handlers[event] ?? [];
      list.forEach((fn) => fn(data));
      return list.length;
    }
  };
}

const pricing = {
  regular: (subtotal) => subtotal,
  member: (subtotal) => subtotal * 0.9,
  holiday: (subtotal) => Math.max(subtotal * 0.8, 5)
};

function priceOrder(items, plan) {
  if (!Object.hasOwn(pricing, plan)) {
    throw new Error("Unknown plan");
  }
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  return Math.round(pricing[plan](subtotal) * 100) / 100;
}

function createOrderSystem(bus) {
  let nextId = 1;
  return {
    place(items, plan) {
      try {
        const total = priceOrder(items, plan);
        const order = { id: nextId++, items, total, plan };
        bus.emit("order", order);
        return order;
      } catch (error) {
        bus.emit("error", error.message);
        throw error;
      }
    }
  };
}

function indexById(orders) {
  return new Map(orders.map((order) => [order.id, order]));
}`,
    tests: `
      test('bus calls handlers and counts them', () => { const bus = createBus(); const seen = []; bus.on('a', (d) => seen.push('1' + d)); bus.on('a', (d) => seen.push('2' + d)); assertEqual(bus.emit('a', 'x'), 2); assertEqual(seen, ['1x', '2x']); });
      test('bus with no handlers', () => assertEqual(createBus().emit('nothing'), 0));
      test('unsubscribe works', () => { const bus = createBus(); let n = 0; const off = bus.on('a', () => n++); bus.emit('a'); off(); bus.emit('a'); assertEqual(n, 1); });
      test('regular pricing', () => assertEqual(priceOrder([{ price: 10, qty: 2 }, { price: 5, qty: 1 }], 'regular'), 25));
      test('member pricing', () => assertEqual(priceOrder([{ price: 10, qty: 2 }], 'member'), 18));
      test('holiday pricing', () => assertEqual(priceOrder([{ price: 10, qty: 2 }], 'holiday'), 16));
      test('holiday never goes below 5', () => assertEqual(priceOrder([{ price: 1, qty: 1 }], 'holiday'), 5));
      test('unknown plan', () => assertThrows(() => priceOrder([], 'gold'), 'Unknown plan'));
      test('pricing is a lookup of strategies', () => assertEqual(Object.keys(pricing).sort(), ['holiday', 'member', 'regular']));
      test('place creates numbered orders and emits', () => {
        const bus = createBus(); const seen = []; bus.on('order', (o) => seen.push(o.id));
        const sys = createOrderSystem(bus);
        const a = sys.place([{ price: 4, qty: 5 }], 'member');
        const b = sys.place([{ price: 1, qty: 1 }], 'regular');
        assertEqual([a.id, a.total, a.plan, b.id], [1, 18, 'member', 2]);
        assertEqual(seen, [1, 2]);
      });
      test('place emits an error and rethrows', () => {
        const bus = createBus(); const errors = []; bus.on('error', (m) => errors.push(m));
        const sys = createOrderSystem(bus);
        assertThrows(() => sys.place([], 'nope'), 'Unknown plan');
        assertEqual(errors, ['Unknown plan']);
      });
      test('indexById gives quick lookups', () => { const m = indexById([{ id: 1, total: 5 }, { id: 7, total: 9 }]); assert(m instanceof Map, 'Return a Map.'); assertEqual(m.get(7).total, 9); assertEqual(m.has(2), false); });
    `,
    stretch: [
      'Add a <code>once(event, fn)</code> method to the bus.',
      'Add a <code>"gift"</code> plan that rounds the total <b>up</b> to the next whole number.'
    ]
  }
});

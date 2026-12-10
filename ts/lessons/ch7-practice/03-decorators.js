window.LESSONS.push({
  id: 'decorators',
  title: 'Decorators',
  summary: 'Standard decorators: functions that wrap or register classes, methods, fields and accessors with an @ syntax. Write logging, timing, validation and registration decorators with full types.',
  sections: [
    {
      heading: 'What a decorator is',
      html: `
        <p>A <b>decorator</b> is a function you attach with <code>@name</code> in front of a class or a class member. It runs once, when the class is defined, and can <b>replace</b> the method (to wrap it with extra behaviour), <b>observe</b> it (to register it somewhere), or set up initial values.</p>
        <p>Frameworks use them a lot: Angular (<code>@Component</code>), NestJS (<code>@Get()</code>), Lit (<code>@property</code>), MobX (<code>@observable</code>). Since TypeScript 5.0, decorators follow the official JavaScript proposal (stage 3), so they need no special compiler flag. Older projects use <code>"experimentalDecorators": true</code>, a different, older design with different signatures.</p>`
    },
    {
      heading: 'A method decorator',
      html: `
        <p>A method decorator receives the original method and a <b>context</b> object (its name, whether it is static or private, and more). If it returns a function, that function <b>replaces</b> the method.</p>
        <pre>function log(original, context: ClassMethodDecoratorContext) {
  return function (this: unknown, ...args: unknown[]) { ...; return original.apply(this, args); };
}</pre>`,
      examples: [
        {
          code: ts`function log<This, Args extends unknown[], R>(
  original: (this: This, ...args: Args) => R,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>
) {
  const name = String(context.name);
  return function (this: This, ...args: Args): R {
    console.log("→ " + name + "(" + args.join(", ") + ")");
    const result = original.apply(this, args);
    console.log("← " + name + " = " + result);
    return result;
  };
}

class Calculator {
  @log
  add(a: number, b: number): number {
    return a + b;
  }
}

new Calculator().add(2, 3);`,
          expect: '→ add(2, 3)\n← add = 5'
        }
      ],
      tip: 'Typing the decorator generically (<code>This</code>, <code>Args</code>, <code>R</code>) means it works on any method and keeps its exact signature.'
    },
    {
      heading: 'Decorator factories',
      html: `
        <p>To give a decorator options, write a function that <b>returns</b> a decorator: <code>@retry(3)</code>, <code>@minLength(8)</code>. This is called a <b>decorator factory</b>.</p>`,
      examples: [
        {
          code: ts`function retry(times: number) {
  return function <This, Args extends unknown[], R>(
    original: (this: This, ...args: Args) => R,
    _context: ClassMethodDecoratorContext
  ) {
    return function (this: This, ...args: Args): R {
      for (let attempt = 1; ; attempt++) {
        try {
          return original.apply(this, args);
        } catch (e) {
          console.log("attempt " + attempt + " failed");
          if (attempt >= times) throw e;
        }
      }
    };
  };
}

class Sensor {
  private reads = 0;
  @retry(3)
  read(): number {
    this.reads++;
    if (this.reads < 3) throw new Error("noise");
    return 21.5;
  }
}

console.log(new Sensor().read());`,
          expect: 'attempt 1 failed\nattempt 2 failed\n21.5'
        }
      ]
    },
    {
      heading: 'Field and accessor decorators',
      html: `
        <p>A <b>field</b> decorator cannot see the value yet; it may return an <b>initializer</b> function that transforms the starting value. The <code>accessor</code> keyword creates a getter/setter pair backed by a private field; an <b>accessor</b> decorator can wrap both, which is perfect for validation or change tracking.</p>`,
      examples: [
        {
          code: ts`function trimmed(_value: undefined, _context: ClassFieldDecoratorContext<unknown, string>) {
  return (initial: string) => initial.trim();
}

function range(min: number, max: number) {
  return function <This>(target: ClassAccessorDecoratorTarget<This, number>, context: ClassAccessorDecoratorContext<This, number>) {
    return {
      set(this: This, value: number) {
        if (value < min || value > max) throw new RangeError(String(context.name) + " must be " + min + "-" + max);
        target.set.call(this, value);
      }
    };
  };
}

class Settings {
  @trimmed title = "   My app  ";
  @range(8, 72) accessor fontSize = 14;
}

const s = new Settings();
s.fontSize = 20;
console.log(JSON.stringify(s.title), s.fontSize);
try { s.fontSize = 100; } catch (e) { console.log((e as Error).message); }`,
          expect: '"My app" 20\nfontSize must be 8-72'
        }
      ]
    },
    {
      heading: 'Class decorators and registration',
      html: `
        <p>A class decorator receives the class itself. A common use is <b>registration</b>: putting classes in a lookup table by name (plugins, routes, commands). <code>context.addInitializer</code> runs code once per instance (for members) or once for the class.</p>`,
      examples: [
        {
          code: ts`const commands = new Map<string, new () => { run(): string }>();

function command(name: string) {
  return function <T extends new () => { run(): string }>(cls: T, _context: ClassDecoratorContext<T>) {
    commands.set(name, cls);
  };
}

function bound<This, F extends (this: This, ...args: any[]) => any>(method: F, context: ClassMethodDecoratorContext<This, F>) {
  context.addInitializer(function (this: This) {
    (this as any)[context.name] = method.bind(this);
  });
}

@command("hello")
class Hello { run() { return "Hello!"; } }

@command("time")
class Time { run() { return "It is 12:00"; } }

class Button {
  label = "OK";
  @bound click() { return "clicked " + this.label; }
}

for (const [name, Cls] of commands) console.log(name, "→", new Cls().run());
const { click } = new Button();          // detached method: this still works
console.log(click());`,
          expect: 'hello → Hello!\ntime → It is 12:00\nclicked OK'
        }
      ]
    },
    {
      heading: 'Order and when to use them',
      html: `
        <ul>
          <li>Several decorators on one member are applied <b>bottom-up</b> (the one nearest the method wraps it first).</li>
          <li>Decorators run when the class is <b>defined</b>, not when it is used.</li>
          <li>They are great for cross-cutting concerns used in many places (logging, timing, caching, validation, binding, registration). For one-off logic, a plain function call is clearer.</li>
          <li>You cannot decorate plain functions or variables, only classes and class members.</li>
        </ul>`
    }
  ],
  mistakes: [
    'Mixing old <code>experimentalDecorators</code> examples (target, key, descriptor) with standard decorators (value, context).',
    'Forgetting to <code>return</code> the wrapper from a method decorator, so nothing changes.',
    'Using an arrow function as the wrapper: it loses <code>this</code>. Return a <code>function</code>.',
    'Expecting a field decorator to see the field value directly; return an initializer instead.'
  ],
  recap: [
    'A decorator is a function applied with @ to a class or member when the class is defined.',
    'Method decorators get (method, context) and may return a replacement.',
    'Decorator factories (<code>@retry(3)</code>) return a decorator.',
    'Field decorators return an initializer; accessor decorators wrap get/set.',
    'Class decorators can register classes; addInitializer runs setup code.'
  ],
  exercises: [
    {
      id: 'dc-timed',
      title: 'A counting decorator',
      instructions: `<p>Write a method decorator <code>counted</code> that counts calls per method name in the shared <code>calls</code> map (<code>calls.get("save")</code> is 2 after two calls to <code>save</code>), then calls the original method and returns its result.</p>`,
      starter: ts`const calls = new Map<string, number>();

function counted(original: any, context: ClassMethodDecoratorContext) {
}

class Store {
  @counted save(x: number) { return x * 2; }
  @counted load() { return "data"; }
}`,
      hint: 'const name = String(context.name); return function (this: unknown, ...args: unknown[]) { calls.set(name, (calls.get(name) ?? 0) + 1); return original.apply(this, args); };',
      solution: ts`const calls = new Map<string, number>();

function counted<This, Args extends unknown[], R>(
  original: (this: This, ...args: Args) => R,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>
) {
  const name = String(context.name);
  return function (this: This, ...args: Args): R {
    calls.set(name, (calls.get(name) ?? 0) + 1);
    return original.apply(this, args);
  };
}

class Store {
  @counted save(x: number) { return x * 2; }
  @counted load() { return "data"; }
}`,
      tests: ts`
test('counts and returns', () => {
  const s = new Store();
  assertEqual(s.save(2), 4);
  s.save(3);
  assertEqual(s.load(), "data");
  assertEqual(calls.get("save"), 2);
  assertEqual(calls.get("load"), 1);
});
`
    },
    {
      id: 'dc-memo',
      title: 'Memoize',
      instructions: `<p>Write a method decorator <code>memo</code> for methods with one argument. It caches results per instance and argument, so the original method runs only once for each argument. Use a <code>WeakMap</code> from instance to a <code>Map</code> of argument to result.</p>`,
      starter: ts`function memo(original: any, context: ClassMethodDecoratorContext) {
  return original;
}

class Fib {
  runs = 0;
  @memo calc(n: number): number {
    this.runs++;
    return n < 2 ? n : this.calc(n - 1) + this.calc(n - 2);
  }
}`,
      hint: 'const caches = new WeakMap<object, Map<A, R>>(); return function (this: This, arg: A): R { let c = caches.get(this); if (!c) { c = new Map(); caches.set(this, c); } if (!c.has(arg)) c.set(arg, original.call(this, arg)); return c.get(arg)!; };',
      solution: ts`function memo<This extends object, A, R>(
  original: (this: This, arg: A) => R,
  _context: ClassMethodDecoratorContext<This, (this: This, arg: A) => R>
) {
  const caches = new WeakMap<This, Map<A, R>>();
  return function (this: This, arg: A): R {
    let cache = caches.get(this);
    if (!cache) {
      cache = new Map();
      caches.set(this, cache);
    }
    if (!cache.has(arg)) cache.set(arg, original.call(this, arg));
    return cache.get(arg) as R;
  };
}

class Fib {
  runs = 0;
  @memo calc(n: number): number {
    this.runs++;
    return n < 2 ? n : this.calc(n - 1) + this.calc(n - 2);
  }
}`,
      tests: ts`
test('fast fib', () => { const f = new Fib(); assertEqual(f.calc(30), 832040); assertEqual(f.runs, 31); });
test('per instance', () => { const a = new Fib(); const b = new Fib(); a.calc(5); b.calc(5); assertEqual(b.runs, 6); });
`
    }
  ],
  quiz: [
    {
      q: 'When does a decorator run?',
      options: ['Every time the method is called', 'Once, when the class is defined', 'Only in tests', 'When the program ends'],
      answer: 1,
      explain: 'It runs at definition time; its returned wrapper runs on each call.'
    },
    {
      q: 'What is <code>@retry(3)</code>?',
      options: ['A class', 'A decorator factory call that returns a decorator', 'A type', 'An error'],
      answer: 1,
      explain: 'Factories take options and return the real decorator.'
    },
    {
      q: 'What can a method decorator return?',
      options: ['Nothing useful', 'A function that replaces the method', 'A new class', 'A string'],
      answer: 1,
      explain: 'The returned function becomes the method.'
    },
    {
      q: 'Why use <code>function</code> and not an arrow for the wrapper?',
      options: ['Style only', 'An arrow cannot receive the instance as this', 'Arrows are slower', 'Decorators forbid arrows'],
      answer: 1,
      explain: 'The wrapper must get this from the call, like the original method.'
    }
  ],
  project: {
    id: 'dc-validate',
    title: 'Project: Validated models',
    instructions: `<p>Build small validation decorators for accessor fields and a <code>validate</code> helper.</p>
      <ol>
        <li>The starter has a registry: a <code>WeakMap</code> from each object to its list of rules. Each decorator uses <code>context.addInitializer</code> to add its rule to that list when an object is created.</li>
        <li><code>required</code>: an accessor decorator; empty strings are an error <code>"name is required"</code>.</li>
        <li><code>min(n)</code>: an accessor decorator for numbers: <code>"age must be at least 18"</code>.</li>
        <li><code>email</code>: string must match <code>/^[^@\\s]+@[^@\\s]+$/</code>: <code>"email is not an email"</code>.</li>
        <li><code>validate(obj: object): string[]</code>: runs every registered rule for that object (in declaration order) and returns the messages.</li>
      </ol>
      <p>Decorators only <b>register</b> rules (they do not throw on set), so a form can show all errors at once. Remember that decorators apply bottom-up: in <code>@email @required accessor email</code>, the required rule is registered first.</p>`,
    starter: ts`type Rule = (value: unknown) => string | null;
const rules = new WeakMap<object, { name: string; rule: Rule }[]>();
`,
    hint: 'A helper addRule(context, rule) calls context.addInitializer(function () { const list = rules.get(this) ?? []; list.push({ name: String(context.name), rule }); rules.set(this, list); }). validate reads (obj as any)[name] for each.',
    solution: ts`type Rule = (value: unknown) => string | null;
const rules = new WeakMap<object, { name: string; rule: Rule }[]>();

function addRule<This extends object, V>(context: ClassAccessorDecoratorContext<This, V>, make: (name: string) => Rule): void {
  const name = String(context.name);
  context.addInitializer(function (this: This) {
    const list = rules.get(this) ?? [];
    list.push({ name, rule: make(name) });
    rules.set(this, list);
  });
}

function required<This extends object>(_t: ClassAccessorDecoratorTarget<This, string>, context: ClassAccessorDecoratorContext<This, string>): void {
  addRule(context, (name) => (v) => (typeof v === "string" && v.trim() !== "" ? null : name + " is required"));
}

function min(n: number) {
  return function <This extends object>(_t: ClassAccessorDecoratorTarget<This, number>, context: ClassAccessorDecoratorContext<This, number>): void {
    addRule(context, (name) => (v) => (typeof v === "number" && v >= n ? null : name + " must be at least " + n));
  };
}

function email<This extends object>(_t: ClassAccessorDecoratorTarget<This, string>, context: ClassAccessorDecoratorContext<This, string>): void {
  addRule(context, (name) => (v) => (typeof v === "string" && /^[^@\s]+@[^@\s]+$/.test(v) ? null : name + " is not an email"));
}

function validate(obj: object): string[] {
  const out: string[] = [];
  for (const { name, rule } of rules.get(obj) ?? []) {
    const message = rule((obj as Record<string, unknown>)[name]);
    if (message) out.push(message);
  }
  return out;
}`,
    tests: ts`
class Member {
  @required accessor name = "";
  @email @required accessor email = "";
  @min(18) accessor age = 0;
}
test('all errors at once', () => assertEqual(validate(new Member()), ["name is required", "email is required", "email is not an email", "age must be at least 18"]));
test('valid member', () => { const m = new Member(); m.name = "Ada"; m.email = "ada@x.dev"; m.age = 36; assertEqual(validate(m), []); });
test('some errors', () => { const m = new Member(); m.name = "Ada"; m.email = "nope"; m.age = 18; assertEqual(validate(m), ["email is not an email"]); });
test('plain objects have no rules', () => assertEqual(validate({}), []));
`,
    stretch: [
      'Add <code>@maxLength(n)</code>.',
      'Make <code>validate</code> return <code>Partial&lt;Record&lt;keyof T, string[]&gt;&gt;</code> for a generic T.'
    ]
  }
});

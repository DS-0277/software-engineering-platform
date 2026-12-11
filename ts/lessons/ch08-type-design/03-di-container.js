window.LESSONS.push({
  id: 'di-container',
  title: 'Dependency Injection with Typed Tokens',
  summary: 'Build the kind of container frameworks like Angular and NestJS use, fully typed: tokens that carry their type, factories that receive the container, singletons versus fresh instances, catching cycles, and plugins that register services.',
  sections: [
    {
      heading: 'From passing helpers to a container',
      html: `
        <p>Chapter 7 showed dependency injection by hand: pass a <code>Clock</code> or a <code>Mailer</code> into the code that needs it. In a large app the wiring itself becomes a chore: the logger needs the config, the mailer needs the logger and the config, the user service needs the mailer and the database... A <b>container</b> holds recipes ("how to make a Mailer") and builds each service, with its dependencies, when it is first asked for.</p>
        <p>The typing problem: <code>container.get("mailer")</code> should return a <code>Mailer</code>, not <code>unknown</code>. Two good answers: a <b>service map</b> interface, or <b>tokens</b> that carry their type.</p>`
    },
    {
      heading: 'Option 1: a service map',
      html: `
        <p>Describe every service in one interface. <code>get&lt;K extends keyof Services&gt;(key: K): Services[K]</code> then returns the right type for each name. Simple, and with <b>interface merging</b> (Chapter 5) each module can add its own services to the map.</p>`,
      examples: [
        {
          code: ts`interface Services {
  config: { apiUrl: string };
  logger: { log(msg: string): void; lines: string[] };
}

type Factories = { [K in keyof Services]: (get: <J extends keyof Services>(key: J) => Services[J]) => Services[K] };

function createContainer(factories: Factories) {
  const made = new Map<keyof Services, unknown>();
  const get = <K extends keyof Services>(key: K): Services[K] => {
    if (!made.has(key)) made.set(key, factories[key](get));
    return made.get(key) as Services[K];
  };
  return { get };
}

const c = createContainer({
  config: () => ({ apiUrl: "https://api.example.com" }),
  logger: (get) => {
    const lines: string[] = [];
    return { lines, log: (m) => lines.push(get("config").apiUrl + " " + m) };
  }
});
c.get("logger").log("started");
console.log(c.get("logger").lines, c.get("logger") === c.get("logger"));`,
          expect: "[ 'https://api.example.com started' ] true"
        }
      ]
    },
    {
      heading: 'Option 2: tokens that carry a type',
      html: `
        <p>A service map needs one central list. <b>Tokens</b> remove that: a token is a small object created next to the interface it stands for, with the type as a <b>phantom</b> type parameter (it appears only in the type, never at run time). <code>resolve(token: Token&lt;T&gt;): T</code> then returns the right type for any token, from any module. Angular's <code>InjectionToken&lt;T&gt;</code> is exactly this.</p>`,
      examples: [
        {
          code: ts`class Token<T> {
  declare readonly _type: T;           // phantom: only the type checker sees it
  constructor(readonly name: string) {}
}

interface Clock { now(): number }
interface Greeter { greet(name: string): string }

const CLOCK = new Token<Clock>("Clock");
const GREETER = new Token<Greeter>("Greeter");

class Container {
  private factories = new Map<Token<any>, (c: Container) => unknown>();
  private singletons = new Map<Token<any>, unknown>();
  register<T>(token: Token<T>, factory: (c: Container) => T): this {
    this.factories.set(token, factory);
    return this;
  }
  resolve<T>(token: Token<T>): T {
    if (!this.singletons.has(token)) {
      const f = this.factories.get(token);
      if (!f) throw new Error("No provider for " + token.name);
      this.singletons.set(token, f(this));
    }
    return this.singletons.get(token) as T;
  }
}

const c = new Container()
  .register(CLOCK, () => ({ now: () => 9 }))
  .register(GREETER, (c) => ({ greet: (n) => "Hi " + n + ", it is " + c.resolve(CLOCK).now() + " o'clock" }));

console.log(c.resolve(GREETER).greet("Ada"));`,
          expect: "Hi Ada, it is 9 o'clock"
        },
        {
          caption: 'Registering the wrong kind of object for a token is caught:',
          code: ts`class Token<T> { declare readonly _type: T; constructor(readonly name: string) {} }
interface Clock { now(): number }
const CLOCK = new Token<Clock>("Clock");
declare function register<T>(token: Token<T>, factory: () => T): void;
register(CLOCK, () => ({ time: 9 }));`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Lifetimes and cycles',
      html: `
        <p>Containers usually offer two <b>lifetimes</b>: a <b>singleton</b> is made once and shared (config, database pool), a <b>transient</b> is made fresh every time (a request handler with its own state). They also have to handle a classic bug: A needs B and B needs A. Without a check, resolving recurses forever; a good container tracks what it is currently building and reports the <b>cycle</b> as a readable path.</p>`,
      examples: [
        {
          code: ts`const building: string[] = [];
const recipes: Record<string, () => unknown> = {
  a: () => ({ b: resolve("b") }),
  b: () => ({ a: resolve("a") })
};
function resolve(name: string): unknown {
  if (building.includes(name)) throw new Error("Cycle: " + [...building, name].join(" -> "));
  building.push(name);
  try { return recipes[name](); } finally { building.pop(); }
}
try { resolve("a"); } catch (e) { console.log((e as Error).message); }`,
          expect: 'Cycle: a -> b -> a'
        }
      ]
    },
    {
      heading: 'Containers and decorators',
      html: `
        <p>NestJS and Angular hide the container behind <b>decorators</b>: <code>@Injectable()</code> on a class, and the constructor parameter types tell the framework what to inject. That needs extra metadata emitted by the compiler (<code>emitDecoratorMetadata</code>, legacy decorators). The explicit style in this lesson (tokens and factories) works with standard decorators, type stripping and any bundler, and every dependency is visible in the code.</p>`
    }
  ],
  mistakes: [
    'A container with <code>get(name: string): any</code>: every call site loses its types.',
    'Registering a token with a factory of the wrong type and casting to make it compile.',
    'Making everything a singleton, including services that hold per-request state.',
    'Letting a dependency cycle recurse until the stack overflows.'
  ],
  recap: [
    'A container builds services and their dependencies from registered recipes.',
    'A service map interface types <code>get(key)</code> by key.',
    'Tokens with a phantom type parameter type <code>resolve(token)</code> from anywhere.',
    'Singletons are shared, transients are fresh; track what is being built to report cycles.'
  ],
  exercises: [
    {
      id: 'di-transient',
      title: 'Add transient services',
      instructions: `<p>Extend the token container so that <code>register(token, factory, lifetime)</code> takes <code>lifetime: "singleton" | "transient"</code> (default <code>"singleton"</code>). Transient services are built fresh on every <code>resolve</code>. Unknown tokens still throw <code>Error("No provider for NAME")</code>.</p>`,
      starter: ts`class Token<T> {
  declare readonly _type: T;
  constructor(readonly name: string) {}
}

class Container {
  private factories = new Map<Token<any>, (c: Container) => unknown>();
  private singletons = new Map<Token<any>, unknown>();
  register<T>(token: Token<T>, factory: (c: Container) => T): this {
    this.factories.set(token, factory);
    return this;
  }
  resolve<T>(token: Token<T>): T {
    if (!this.singletons.has(token)) {
      const f = this.factories.get(token);
      if (!f) throw new Error("No provider for " + token.name);
      this.singletons.set(token, f(this));
    }
    return this.singletons.get(token) as T;
  }
}`,
      hint: 'Store { factory, lifetime } per token. In resolve: if lifetime is transient, return factory(this) as T without caching.',
      solution: ts`class Token<T> {
  declare readonly _type: T;
  constructor(readonly name: string) {}
}

type Lifetime = "singleton" | "transient";

class Container {
  private providers = new Map<Token<any>, { factory: (c: Container) => unknown; lifetime: Lifetime }>();
  private singletons = new Map<Token<any>, unknown>();
  register<T>(token: Token<T>, factory: (c: Container) => T, lifetime: Lifetime = "singleton"): this {
    this.providers.set(token, { factory, lifetime });
    return this;
  }
  resolve<T>(token: Token<T>): T {
    const p = this.providers.get(token);
    if (!p) throw new Error("No provider for " + token.name);
    if (p.lifetime === "transient") return p.factory(this) as T;
    if (!this.singletons.has(token)) this.singletons.set(token, p.factory(this));
    return this.singletons.get(token) as T;
  }
}`,
      tests: ts`
let made = 0;
const ID = new Token<{ n: number }>("Id");
const CFG = new Token<{ env: string }>("Config");
const c = new Container().register(ID, () => ({ n: ++made }), "transient").register(CFG, () => ({ env: "test" }));
test('transient', () => assertEqual([c.resolve(ID).n, c.resolve(ID).n], [1, 2]));
test('singleton', () => assert(c.resolve(CFG) === c.resolve(CFG)));
test('unknown', () => assertThrows(() => c.resolve(new Token<string>("Nope")), "No provider for Nope"));
// @check: resolve returns the token's type
typeIs<Equal<ReturnType<typeof c.resolve<{ env: string }>>, { env: string }>>();
// @ts-expect-error
() => { c.register(ID, () => "one", "transient"); };
// @ts-expect-error
() => { c.register(CFG, () => ({ env: "x" }), "scoped"); };
// @end
`
    },
    {
      id: 'di-cycles',
      title: 'Report dependency cycles',
      instructions: `<p>Add cycle detection to <code>resolve</code>: while a token is being built, resolving it again must throw <code>Error("Cycle: A -> B -> A")</code> using the token names in the order they were entered. After an error, the container must still work for other tokens.</p>`,
      starter: ts`class Token<T> {
  declare readonly _type: T;
  constructor(readonly name: string) {}
}

class Container {
  private factories = new Map<Token<any>, (c: Container) => unknown>();
  private made = new Map<Token<any>, unknown>();
  register<T>(token: Token<T>, factory: (c: Container) => T): this {
    this.factories.set(token, factory);
    return this;
  }
  resolve<T>(token: Token<T>): T {
    if (!this.made.has(token)) {
      const f = this.factories.get(token);
      if (!f) throw new Error("No provider for " + token.name);
      this.made.set(token, f(this));
    }
    return this.made.get(token) as T;
  }
}`,
      hint: 'Keep private building: Token<any>[] = []. Before calling the factory: if (this.building.includes(token)) throw ...; push; try { ... } finally { pop }.',
      solution: ts`class Token<T> {
  declare readonly _type: T;
  constructor(readonly name: string) {}
}

class Container {
  private factories = new Map<Token<any>, (c: Container) => unknown>();
  private made = new Map<Token<any>, unknown>();
  private building: Token<any>[] = [];
  register<T>(token: Token<T>, factory: (c: Container) => T): this {
    this.factories.set(token, factory);
    return this;
  }
  resolve<T>(token: Token<T>): T {
    if (!this.made.has(token)) {
      const f = this.factories.get(token);
      if (!f) throw new Error("No provider for " + token.name);
      if (this.building.includes(token)) {
        throw new Error("Cycle: " + [...this.building, token].map((t) => t.name).join(" -> "));
      }
      this.building.push(token);
      try { this.made.set(token, f(this)); } finally { this.building.pop(); }
    }
    return this.made.get(token) as T;
  }
}`,
      tests: ts`
const A = new Token<{ b: unknown }>("A");
const B = new Token<{ c: unknown }>("B");
const C = new Token<{ a: unknown }>("C");
const OK = new Token<number>("Ok");
const c = new Container()
  .register(A, (c) => ({ b: c.resolve(B) }))
  .register(B, (c) => ({ c: c.resolve(C) }))
  .register(C, (c) => ({ a: c.resolve(A) }))
  .register(OK, () => 42);
test('cycle', () => assertThrows(() => c.resolve(A), "Cycle: A -> B -> C -> A"));
test('still works', () => assertEqual(c.resolve(OK), 42));
test('cycle again from B', () => assertThrows(() => c.resolve(B), "Cycle: B -> C -> A -> B"));
`
    }
  ],
  quiz: [
    { q: 'What is a phantom type parameter?', options: ['A parameter that is optional', 'A type parameter used only in types, never at run time', 'A deprecated generic', 'A parameter of type never'], answer: 1, explain: 'Token<T> stores no T value; it only carries the type.' },
    { q: 'Why is <code>get(name: string): any</code> a poor container API?', options: ['It is slow', 'Every caller loses the service type', 'Strings cannot be keys', 'It cannot be tested'], answer: 1, explain: 'Use a service map or typed tokens instead.' },
    { q: 'Which lifetime fits a service with per-request state?', options: ['Singleton', 'Transient', 'Global', 'Static'], answer: 1, explain: 'A transient is built fresh for each use.' },
    { q: 'How does a container detect a cycle?', options: ['It cannot', 'By tracking which tokens are currently being built', 'By counting calls', 'With a timeout'], answer: 1, explain: 'Resolving a token that is already being built means a cycle.' }
  ],
  project: {
    id: 'di-project',
    title: 'Project: Plugins for an app',
    instructions: `<p>Build an app container that <b>plugins</b> fill in:</p>
      <ul>
        <li><code>Token&lt;T&gt;</code> and <code>Container</code> with <code>register</code> and <code>resolve</code> (singletons) as in the lesson, plus <code>has(token)</code>.</li>
        <li><code>interface Plugin { name: string; requires?: Token&lt;any&gt;[]; setup(c: Container): void }</code>.</li>
        <li><code>createApp(plugins: Plugin[])</code> runs each plugin's <code>setup</code> in order and returns the container. Before setting up a plugin, every token in its <code>requires</code> must already be registered, otherwise throw <code>Error("PLUGIN needs TOKEN")</code>.</li>
        <li>Write two plugins: <code>configPlugin</code> registers <code>CONFIG: Token&lt;{ greeting: string }&gt;</code> with greeting <code>"Hello"</code>; <code>greeterPlugin</code> requires CONFIG and registers <code>GREETER: Token&lt;(name: string) =&gt; string&gt;</code> that returns <code>"GREETING, NAME!"</code>.</li>
      </ul>`,
    starter: ts`class Token<T> {
  declare readonly _type: T;
  constructor(readonly name: string) {}
}
`,
    hint: 'createApp: const c = new Container(); for (const p of plugins) { for (const t of p.requires ?? []) if (!c.has(t)) throw new Error(p.name + " needs " + t.name); p.setup(c); } return c;',
    solution: ts`class Token<T> {
  declare readonly _type: T;
  constructor(readonly name: string) {}
}

class Container {
  private factories = new Map<Token<any>, (c: Container) => unknown>();
  private made = new Map<Token<any>, unknown>();
  register<T>(token: Token<T>, factory: (c: Container) => T): this {
    this.factories.set(token, factory);
    return this;
  }
  has(token: Token<any>): boolean {
    return this.factories.has(token);
  }
  resolve<T>(token: Token<T>): T {
    if (!this.made.has(token)) {
      const f = this.factories.get(token);
      if (!f) throw new Error("No provider for " + token.name);
      this.made.set(token, f(this));
    }
    return this.made.get(token) as T;
  }
}

interface Plugin {
  name: string;
  requires?: Token<any>[];
  setup(c: Container): void;
}

function createApp(plugins: Plugin[]): Container {
  const c = new Container();
  for (const p of plugins) {
    for (const t of p.requires ?? []) {
      if (!c.has(t)) throw new Error(p.name + " needs " + t.name);
    }
    p.setup(c);
  }
  return c;
}

const CONFIG = new Token<{ greeting: string }>("Config");
const GREETER = new Token<(name: string) => string>("Greeter");

const configPlugin: Plugin = {
  name: "config",
  setup: (c) => { c.register(CONFIG, () => ({ greeting: "Hello" })); }
};

const greeterPlugin: Plugin = {
  name: "greeter",
  requires: [CONFIG],
  setup: (c) => { c.register(GREETER, (c) => (name) => c.resolve(CONFIG).greeting + ", " + name + "!"); }
};`,
    tests: ts`
test('app works', () => assertEqual(createApp([configPlugin, greeterPlugin]).resolve(GREETER)("Ada"), "Hello, Ada!"));
test('order matters', () => assertThrows(() => createApp([greeterPlugin, configPlugin]), "greeter needs Config"));
test('has', () => assertEqual([createApp([configPlugin]).has(CONFIG), createApp([]).has(CONFIG)], [true, false]));
// @check: tokens carry their types
const app = createApp([configPlugin, greeterPlugin]);
typeIs<Equal<ReturnType<typeof app.resolve<(name: string) => string>>, (name: string) => string>>();
// @ts-expect-error
() => { app.register(CONFIG, () => ({ greet: "hi" })); };
// @end
`
  }
});

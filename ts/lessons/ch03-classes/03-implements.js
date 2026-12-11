window.LESSONS.push({
  id: 'implements',
  title: 'Interfaces and Classes',
  summary: 'Contracts with implements, coding to an interface instead of a class, swapping implementations (dependency injection), and how structural typing works with classes.',
  sections: [
    {
      heading: 'implements: promising a shape',
      html: `
        <p>A class can say it <b>implements</b> an interface: "my objects will have everything this interface describes". TypeScript then checks the class and reports anything missing or with the wrong type.</p>
        <p>An interface is a <b>contract</b> (a list of abilities) with no code. One class can implement <b>many</b> interfaces, even though it can only extend one class.</p>`,
      examples: [
        {
          code: ts`interface Printable {
  print(): string;
}
interface Sizable {
  size(): number;
}

class Invoice implements Printable, Sizable {
  constructor(private lines: string[]) {}
  print(): string { return this.lines.join("\n"); }
  size(): number { return this.lines.length; }
}

const inv = new Invoice(["Tea  3.00", "Cake 4.50"]);
console.log(inv.print());
console.log(inv.size());`,
          expect: 'Tea  3.00\nCake 4.50\n2'
        },
        {
          caption: 'Forgetting something the interface needs is an error:',
          code: ts`interface Printable { print(): string }
class Receipt implements Printable {
  total = 10;
}`,
          expectError: true
        }
      ]
    },
    {
      heading: 'implements only checks',
      html: `
        <p><code>implements</code> does <b>not</b> change the class or give it any code or types. It only checks. In particular, method parameters in the class do not get their types from the interface: you still annotate them.</p>
        <p>And because TypeScript is structural, a class that happens to have the right shape fits the interface even without writing <code>implements</code>. Writing it is still worthwhile: errors show up in the class, where they are easy to fix, instead of far away where the object is used.</p>`,
      examples: [
        {
          code: ts`interface Greeter {
  greet(name: string): string;
}

class Plain {                    // no implements, but the right shape
  greet(name: string): string { return "Hi " + name; }
}

const g: Greeter = new Plain();  // fine: structural typing
console.log(g.greet("Mo"));`,
          expect: 'Hi Mo'
        }
      ]
    },
    {
      heading: 'Code to the interface, not the class',
      html: `
        <p>When a function only needs certain abilities, ask for the <b>interface</b>, not a particular class. Then any class (or plain object) with those abilities can be passed in, including ones written years later. This keeps parts of a program loosely connected.</p>`,
      examples: [
        {
          code: ts`interface Notifier {
  send(to: string, message: string): string;
}

class EmailNotifier implements Notifier {
  send(to: string, message: string) { return "email to " + to + ": " + message; }
}
class SmsNotifier implements Notifier {
  send(to: string, message: string) { return "sms to " + to + ": " + message.slice(0, 19); }
}

function remind(n: Notifier, user: string): string {     // works with ANY Notifier
  return n.send(user, "Your appointment is tomorrow at 10:00");
}

console.log(remind(new EmailNotifier(), "ana@example.com"));
console.log(remind(new SmsNotifier(), "+44 700 900"));`,
          expect: 'email to ana@example.com: Your appointment is tomorrow at 10:00\nsms to +44 700 900: Your appointment is'
        }
      ]
    },
    {
      heading: 'Dependency injection and test doubles',
      html: `
        <p>Push this idea one step further: a class does not create the helpers it needs itself, it <b>receives</b> them in its constructor, typed as interfaces. This is called <b>dependency injection</b>. Its biggest win is testing: in a test you pass in a fake helper that records what happened, without sending real emails or touching a real database.</p>`,
      examples: [
        {
          code: ts`interface Clock { now(): number }
interface Store { save(key: string, value: string): void }

class SessionService {
  constructor(private clock: Clock, private store: Store) {}
  login(user: string): void {
    this.store.save("session:" + user, "started " + this.clock.now());
  }
}

// fakes for a test: no real clock, no real database
const saved: string[] = [];
const fakeClock: Clock = { now: () => 1000 };
const fakeStore: Store = { save: (k, v) => { saved.push(k + " = " + v); } };

new SessionService(fakeClock, fakeStore).login("ana");
console.log(saved);`,
          expect: "[ 'session:ana = started 1000' ]"
        }
      ]
    },
    {
      heading: 'Private members make classes nominal',
      html: `
        <p>One exception to structural typing: if a class has a <code>private</code> or <code>protected</code> member (or a <code>#private</code> field), only objects made by <b>that class</b> (or its subclasses) fit its type. Two classes with identical private fields are not compatible. This is occasionally useful to stop look-alike objects sneaking in.</p>`,
      examples: [
        {
          code: ts`class UserId {
  private brand = "UserId";
  constructor(public value: number) {}
}
class OrderId {
  private brand = "OrderId";
  constructor(public value: number) {}
}

function loadUser(id: UserId) { return "user " + id.value; }

console.log(loadUser(new UserId(7)));
loadUser(new OrderId(7));        // error: an OrderId is not a UserId`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Interfaces for the class itself',
      html: `
        <p><code>implements</code> describes the <b>objects</b> a class makes. To describe the class itself (its constructor and static members), use a <b>construct signature</b>: <code>new (...args) =&gt; Instance</code>. This lets you write functions that take a class and create objects from it, like a tiny factory.</p>`,
      examples: [
        {
          code: ts`interface Plugin { name: string; run(): string }
type PluginClass = new (config: string) => Plugin;

class Logger implements Plugin {
  name = "logger";
  constructor(private level: string) {}
  run() { return "logging at " + this.level; }
}

function load(Cls: PluginClass, config: string): Plugin {
  return new Cls(config);
}
console.log(load(Logger, "debug").run());`,
          expect: 'logging at debug'
        }
      ]
    }
  ],
  mistakes: [
    'Expecting <code>implements</code> to give method parameters their types. Annotate them in the class too.',
    'Asking for a concrete class in a parameter when an interface would do. It makes testing and swapping harder.',
    'Creating helpers with <code>new</code> deep inside a class. Pass them in (dependency injection) so they can be replaced.',
    'Being surprised that two classes with the same private field are incompatible. Private members make types nominal.'
  ],
  recap: [
    '<code>class C implements I1, I2</code> promises the shapes and is checked by TypeScript.',
    '<code>implements</code> only checks; it adds no code and no types.',
    'Accept interfaces in functions so any matching object works.',
    'Dependency injection: receive helpers (typed as interfaces) in the constructor; tests pass fakes.',
    'Private or protected members make a class type nominal.',
    'Describe a class itself with <code>new (...args) =&gt; T</code>.'
  ],
  exercises: [
    {
      id: 'im-storage',
      title: 'Implement an interface',
      instructions: `<p>Write <code>class MemoryStorage implements KeyValueStore</code>, keeping the data in a private <code>Map&lt;string, string&gt;</code>. <code>get</code> returns <code>undefined</code> for missing keys, and <code>keys()</code> returns the keys in insertion order.</p>`,
      starter: ts`interface KeyValueStore {
  get(key: string): string | undefined;
  set(key: string, value: string): void;
  delete(key: string): boolean;
  keys(): string[];
}

class MemoryStorage implements KeyValueStore {
}`,
      hint: 'private data = new Map<string, string>(); then each method calls the matching Map method. keys(): return [...this.data.keys()];',
      solution: ts`interface KeyValueStore {
  get(key: string): string | undefined;
  set(key: string, value: string): void;
  delete(key: string): boolean;
  keys(): string[];
}

class MemoryStorage implements KeyValueStore {
  private data = new Map<string, string>();
  get(key: string): string | undefined { return this.data.get(key); }
  set(key: string, value: string): void { this.data.set(key, value); }
  delete(key: string): boolean { return this.data.delete(key); }
  keys(): string[] { return [...this.data.keys()]; }
}`,
      tests: ts`
// @check: MemoryStorage is a KeyValueStore
const kv: KeyValueStore = new MemoryStorage();
// @end
test('set and get', () => { const s = new MemoryStorage(); s.set("a", "1"); assertEqual(s.get("a"), "1"); assertEqual(s.get("b"), undefined); });
test('delete and keys', () => { const s = new MemoryStorage(); s.set("x", "1"); s.set("y", "2"); assertEqual(s.delete("x"), true); assertEqual(s.delete("x"), false); assertEqual(s.keys(), ["y"]); });
`
    },
    {
      id: 'im-inject',
      title: 'Inject a dependency',
      instructions: `<p><code>Greeter</code> creates its own <code>Date</code>, so it cannot be tested. Change it to receive a <code>Clock</code> (an interface with <code>hour(): number</code>) in its constructor. <code>greet(name)</code> returns <code>"Good morning, Ana"</code> before 12, <code>"Good afternoon, Ana"</code> from 12 to 17, and <code>"Good evening, Ana"</code> from 18.</p>`,
      starter: ts`class Greeter {
  greet(name: string): string {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning, " + name;
    if (hour < 18) return "Good afternoon, " + name;
    return "Good evening, " + name;
  }
}`,
      hint: 'interface Clock { hour(): number } and class Greeter { constructor(private clock: Clock) {} ... const hour = this.clock.hour(); }',
      solution: ts`interface Clock {
  hour(): number;
}

class Greeter {
  constructor(private clock: Clock) {}
  greet(name: string): string {
    const hour = this.clock.hour();
    if (hour < 12) return "Good morning, " + name;
    if (hour < 18) return "Good afternoon, " + name;
    return "Good evening, " + name;
  }
}`,
      tests: ts`
const at = (h: number): Clock => ({ hour: () => h });
test('morning', () => assertEqual(new Greeter(at(9)).greet("Ana"), "Good morning, Ana"));
test('afternoon', () => assertEqual(new Greeter(at(12)).greet("Ana"), "Good afternoon, Ana"));
test('evening', () => assertEqual(new Greeter(at(18)).greet("Ana"), "Good evening, Ana"));
`
    }
  ],
  quiz: [
    {
      q: 'How many interfaces can a class implement?',
      options: ['One', 'Two', 'As many as you like', 'None'],
      answer: 2,
      explain: 'A class extends at most one class but can implement many interfaces.'
    },
    {
      q: 'Does <code>implements I</code> give the class\'s method parameters their types from I?',
      options: ['Yes', 'No: implements only checks; annotate the parameters', 'Only for private methods', 'Only in strict mode'],
      answer: 1,
      explain: 'The class must still declare its own types.'
    },
    {
      q: 'Can an object fit an interface without its class writing <code>implements</code>?',
      options: ['No', 'Yes: TypeScript is structural', 'Only plain objects', 'Only with as'],
      answer: 1,
      explain: 'Shape decides compatibility.'
    },
    {
      q: 'What is dependency injection?',
      options: ['Importing many modules', 'Passing the helpers a class needs into it, instead of creating them inside', 'A security bug', 'Using any'],
      answer: 1,
      explain: 'It makes code flexible and easy to test with fakes.'
    },
    {
      q: 'What does <code>new (name: string) =&gt; Pet</code> describe?',
      options: ['A Pet object', 'A class (constructor) that makes Pets', 'A function returning a string', 'An error'],
      answer: 1,
      explain: 'A construct signature describes something you can call with new.'
    }
  ],
  project: {
    id: 'im-payments',
    title: 'Project: Payment providers',
    instructions: `<p>A shop supports several payment providers behind one interface.</p>
      <ol>
        <li><code>interface PaymentProvider { readonly name: string; charge(amountCents: number): PaymentResult }</code> with <code>type PaymentResult = { ok: true; id: string } | { ok: false; reason: string }</code>.</li>
        <li><code>class CardProvider implements PaymentProvider</code>: name <code>"card"</code>; charges succeed with ids <code>"card-1"</code>, <code>"card-2"</code>… (a private counter); amounts over 100000 fail with reason <code>"limit"</code>.</li>
        <li><code>class WalletProvider implements PaymentProvider</code>: constructed with a balance in cents; succeeds with id <code>"wallet-1"</code>… and lowers the balance; fails with <code>"insufficient"</code> when the balance is too low.</li>
        <li><code>class Checkout</code> receives an array of providers in its constructor. <code>pay(amountCents)</code> tries them <b>in order</b> and returns the first success, or <code>{ ok: false, reason: "all failed: limit, insufficient" }</code> listing every reason.</li>
      </ol>`,
    starter: ts`type PaymentResult = { ok: true; id: string } | { ok: false; reason: string };
`,
    hint: 'In Checkout.pay: const reasons: string[] = []; for (const p of this.providers) { const r = p.charge(amount); if (r.ok) return r; reasons.push(r.reason); } return { ok: false, reason: "all failed: " + reasons.join(", ") };',
    solution: ts`type PaymentResult = { ok: true; id: string } | { ok: false; reason: string };

interface PaymentProvider {
  readonly name: string;
  charge(amountCents: number): PaymentResult;
}

class CardProvider implements PaymentProvider {
  readonly name = "card";
  private count = 0;
  charge(amountCents: number): PaymentResult {
    if (amountCents > 100000) return { ok: false, reason: "limit" };
    this.count++;
    return { ok: true, id: "card-" + this.count };
  }
}

class WalletProvider implements PaymentProvider {
  readonly name = "wallet";
  private count = 0;
  constructor(private balance: number) {}
  charge(amountCents: number): PaymentResult {
    if (amountCents > this.balance) return { ok: false, reason: "insufficient" };
    this.balance -= amountCents;
    this.count++;
    return { ok: true, id: "wallet-" + this.count };
  }
}

class Checkout {
  constructor(private providers: PaymentProvider[]) {}
  pay(amountCents: number): PaymentResult {
    const reasons: string[] = [];
    for (const p of this.providers) {
      const r = p.charge(amountCents);
      if (r.ok) return r;
      reasons.push(r.reason);
    }
    return { ok: false, reason: "all failed: " + reasons.join(", ") };
  }
}`,
    tests: ts`
// @check: both providers are PaymentProviders
const ps: PaymentProvider[] = [new CardProvider(), new WalletProvider(0)];
// @end
test('card', () => { const c = new CardProvider(); assertEqual(c.charge(500), { ok: true, id: "card-1" }); assertEqual(c.charge(500), { ok: true, id: "card-2" }); assertEqual(c.charge(200000), { ok: false, reason: "limit" }); });
test('wallet', () => { const w = new WalletProvider(1000); assertEqual(w.charge(600), { ok: true, id: "wallet-1" }); assertEqual(w.charge(600), { ok: false, reason: "insufficient" }); });
test('checkout tries in order', () => {
  const co = new Checkout([new CardProvider(), new WalletProvider(500000)]);
  assertEqual(co.pay(150000), { ok: true, id: "wallet-1" });
  assertEqual(co.pay(100), { ok: true, id: "card-1" });
});
test('all fail', () => assertEqual(new Checkout([new CardProvider(), new WalletProvider(10)]).pay(200000), { ok: false, reason: "all failed: limit, insufficient" }));
test('a fake provider works too', () => {
  const fake: PaymentProvider = { name: "fake", charge: () => ({ ok: true, id: "fake-1" }) };
  assertEqual(new Checkout([fake]).pay(1), { ok: true, id: "fake-1" });
});
`,
    stretch: [
      'Add a <code>refund(id: string): boolean</code> method to the interface and implement it.',
      'Log every attempt by injecting a <code>Logger</code> interface into Checkout.'
    ]
  }
});

window.LESSONS.push({
  id: 'variance',
  title: 'Variance: When Is Box<Dog> a Box<Animal>?',
  summary: 'If a Dog is an Animal, is a list of Dogs a list of Animals? A function that takes Dogs a function that takes Animals? Learn covariance, contravariance and invariance, where TypeScript is deliberately unsound, and the in and out annotations.',
  sections: [
    {
      heading: 'Subtypes, quickly',
      html: `
        <p><code>Dog</code> is a <b>subtype</b> of <code>Animal</code> when every Dog can be used where an Animal is expected: it has everything an Animal has, maybe more. We write <code>Dog &lt;: Animal</code>.</p>
        <p><b>Variance</b> answers the next question: if <code>Dog &lt;: Animal</code>, what is the relationship between <code>Wrapper&lt;Dog&gt;</code> and <code>Wrapper&lt;Animal&gt;</code>? It depends on what the wrapper <b>does</b> with its T.</p>
        <ul>
          <li><b>Covariant</b> (same direction): the wrapper only <b>gives out</b> T. A <code>() =&gt; Dog</code> is a <code>() =&gt; Animal</code>.</li>
          <li><b>Contravariant</b> (flipped): the wrapper only <b>takes in</b> T. A <code>(a: Animal) =&gt; void</code> is a <code>(d: Dog) =&gt; void</code>, not the other way.</li>
          <li><b>Invariant</b>: it both takes and gives T, so neither direction is safe.</li>
        </ul>`,
      examples: [
        {
          code: ts`interface Animal { name: string }
interface Dog extends Animal { bark(): string }

type Producer<T> = () => T;
type Consumer<T> = (value: T) => void;

const makeDog: Producer<Dog> = () => ({ name: "Rex", bark: () => "woof" });
const makeAnimal: Producer<Animal> = makeDog;            // OK: covariant

const logAnimal: Consumer<Animal> = (a) => console.log("animal", a.name);
const logDog: Consumer<Dog> = logAnimal;                 // OK: contravariant
logDog(makeDog());
console.log(makeAnimal().name);`,
          expect: 'animal Rex\nRex'
        }
      ]
    },
    {
      heading: 'Why parameters flip',
      html: `
        <p>Imagine code that holds a <code>Consumer&lt;Animal&gt;</code> and calls it with a Cat. If we had stored a function that only handles Dogs there, it would call <code>bark()</code> on the Cat and crash. So a Dog-only function cannot stand in for an Animal function. With <code>strictFunctionTypes</code> (part of <code>strict</code>), TypeScript checks function-typed properties this way.</p>`,
      examples: [
        {
          code: ts`interface Animal { name: string }
interface Dog extends Animal { bark(): string }
type Consumer<T> = (value: T) => void;

const onlyDogs: Consumer<Dog> = (d) => console.log(d.bark());
const anyAnimal: Consumer<Animal> = onlyDogs;    // would crash on a cat`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Where TypeScript is unsound on purpose',
      html: `
        <p>Two places are <b>not</b> checked strictly, for convenience:</p>
        <ul>
          <li><b>Arrays are covariant</b> even though you can push into them. <code>Dog[]</code> is accepted as <code>Animal[]</code>, and then pushing a plain Animal puts a non-Dog into your Dog array. Use <code>readonly Animal[]</code> parameters when you only read, and the problem disappears.</li>
          <li><b>Method parameters are bivariant</b>. Members written with method syntax (<code>handle(a: Animal): void</code>) accept narrower parameter types; members written as properties (<code>handle: (a: Animal) =&gt; void</code>) are checked strictly. Prefer property syntax in interfaces when it matters.</li>
        </ul>`,
      examples: [
        {
          caption: 'The array hole: this type-checks and then crashes:',
          code: ts`interface Animal { name: string }
interface Dog extends Animal { bark(): string }

const dogs: Dog[] = [{ name: "Rex", bark: () => "woof" }];
const animals: Animal[] = dogs;          // allowed: arrays are covariant
animals.push({ name: "Tom the cat" });   // now dogs has a non-dog
try { dogs[1].bark(); } catch (e) { console.log("crash:", (e as Error).constructor.name); }`,
          expect: 'crash: TypeError'
        },
        {
          caption: 'Method syntax is let through; property syntax is checked:',
          code: ts`interface Animal { name: string }
interface Dog extends Animal { bark(): string }

interface MethodStyle { handle(a: Animal): void }
interface PropertyStyle { handle: (a: Animal) => void }

const m: MethodStyle = { handle(d: Dog) { d.bark(); } };      // allowed (bivariant)
const p: PropertyStyle = { handle: (d: Dog) => { d.bark(); } }; // error`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Invariance: read and write',
      html: `
        <p>A mutable box that you can both <code>get</code> and <code>set</code> is <b>invariant</b>: a <code>Box&lt;Dog&gt;</code> is not a safe <code>Box&lt;Animal&gt;</code> (someone could set a Cat), and a <code>Box&lt;Animal&gt;</code> is not a <code>Box&lt;Dog&gt;</code> (get might return a Cat). TypeScript measures this from how T is used.</p>`,
      examples: [
        {
          code: ts`interface Animal { name: string }
interface Dog extends Animal { bark(): string }
interface Box<T> { get: () => T; set: (value: T) => void }

declare const dogBox: Box<Dog>;
const animalBox: Box<Animal> = dogBox;   // error: set would accept any Animal`,
          expectError: true
        }
      ]
    },
    {
      heading: 'in and out annotations',
      html: `
        <p>You can write the variance of a type parameter yourself: <code>out T</code> (covariant: T only comes out), <code>in T</code> (contravariant: T only goes in) and <code>in out T</code> (invariant). TypeScript checks that the annotation is true, and it can make checking big generic types faster because it no longer has to measure. Use them in libraries for documentation and speed, not to change behaviour.</p>`,
      examples: [
        {
          code: ts`interface Animal { name: string }
interface Dog extends Animal { bark(): string }

interface Source<out T> { read: () => T }
interface Sink<in T> { write: (value: T) => void }

const dogSource: Source<Dog> = { read: () => ({ name: "Rex", bark: () => "woof" }) };
const animalSource: Source<Animal> = dogSource;
const animalSink: Sink<Animal> = { write: (a) => console.log("wrote", a.name) };
const dogSink: Sink<Dog> = animalSink;
dogSink.write(animalSource.read() as Dog);`,
          expect: 'wrote Rex'
        },
        {
          caption: 'An annotation that is not true is an error:',
          code: ts`interface Source<out T> { read: () => T; write: (value: T) => void }`,
          expectError: true
        }
      ]
    }
  ],
  mistakes: [
    'Assuming <code>Box&lt;Dog&gt;</code> is always a <code>Box&lt;Animal&gt;</code>. It depends on whether Box gives out T, takes T in, or both.',
    'Accepting <code>Animal[]</code> in a function that pushes into it. Take <code>readonly Animal[]</code> if you only read.',
    'Using method syntax for callbacks in interfaces and losing strict parameter checks.',
    'Adding <code>in</code>/<code>out</code> annotations to force a relationship: they are checked, not obeyed.'
  ],
  recap: [
    'Covariant: only gives out T (return types, readonly data). Same direction as T.',
    'Contravariant: only takes T in (parameters). Flipped direction.',
    'Invariant: both, so no direction is safe.',
    'Arrays and method parameters are deliberately unsound; prefer readonly arrays and property syntax.',
    '<code>in</code>, <code>out</code> and <code>in out</code> document and check variance.'
  ],
  exercises: [
    {
      id: 'va-readonly',
      title: 'Make it safe with readonly',
      instructions: `<p><code>totalLength(items)</code> should accept arrays of any objects with a <code>name: string</code> (so a <code>Dog[]</code> works) and return the sum of the name lengths, but it must be a type error to push into the array inside the function. Give the parameter the right type.</p>`,
      starter: ts`interface Named { name: string }

function totalLength(items: Named[]): number {
  let total = 0;
  for (const i of items) total += i.name.length;
  return total;
}`,
      hint: 'readonly Named[] (or ReadonlyArray<Named>).',
      solution: ts`interface Named { name: string }

function totalLength(items: readonly Named[]): number {
  let total = 0;
  for (const i of items) total += i.name.length;
  return total;
}`,
      tests: ts`
interface Dog { name: string; bark(): string }
const dogs: Dog[] = [{ name: "Rex", bark: () => "w" }, { name: "Fido", bark: () => "w" }];
test('sums', () => assertEqual(totalLength(dogs), 7));
// @check: the parameter is read-only
typeIs<Equal<Parameters<typeof totalLength>[0], readonly Named[]>>();
// @end
`
    },
    {
      id: 'va-annotate',
      title: 'Annotate the variance',
      instructions: `<p>Add <code>in</code>, <code>out</code> or <code>in out</code> to each type parameter so that every annotation is correct: <code>Reader&lt;T&gt;</code> (only returns T), <code>Writer&lt;T&gt;</code> (only takes T), <code>Cell&lt;T&gt;</code> (both), and <code>Transform&lt;A, B&gt;</code> (takes A, returns B).</p>`,
      starter: ts`interface Reader<T> { read: () => T }
interface Writer<T> { write: (v: T) => void }
interface Cell<T> { get: () => T; set: (v: T) => void }
interface Transform<A, B> { run: (input: A) => B }`,
      hint: 'Reader<out T>, Writer<in T>, Cell<in out T>, Transform<in A, out B>.',
      solution: ts`interface Reader<out T> { read: () => T }
interface Writer<in T> { write: (v: T) => void }
interface Cell<in out T> { get: () => T; set: (v: T) => void }
interface Transform<in A, out B> { run: (input: A) => B }`,
      tests: ts`
interface Animal { name: string }
interface Dog extends Animal { bark(): string }
test('every parameter is annotated', () => {
  const s = source.replace(/\s+/g, " ");
  for (const want of ["Reader<out T>", "Writer<in T>", "Cell<in out T>", "Transform<in A, out B>"]) {
    assert(s.includes(want), "expected " + want);
  }
});
test('a Reader of dogs is a Reader of animals', () => {
  const r: Reader<Animal> = { read: (): Dog => ({ name: "Rex", bark: () => "w" }) };
  assertEqual(r.read().name, "Rex");
});
// @check: the relationships follow the annotations
declare const rd: Reader<Dog>;
declare const wa: Writer<Animal>;
declare const cd: Cell<Dog>;
declare const tr: Transform<Animal, Dog>;
() => { const ra: Reader<Animal> = rd; };
() => { const wd: Writer<Dog> = wa; };
() => { const t2: Transform<Dog, Animal> = tr; };
// @ts-expect-error
() => { const ca: Cell<Animal> = cd; };
// @end
`
    }
  ],
  quiz: [
    { q: 'A type that only <b>returns</b> T is...', options: ['Contravariant', 'Covariant', 'Invariant', 'Bivariant'], answer: 1, explain: 'Producers keep the direction: Producer&lt;Dog&gt; is a Producer&lt;Animal&gt;.' },
    { q: 'Which is safe?', options: ['Using (d: Dog) =&gt; void as (a: Animal) =&gt; void', 'Using (a: Animal) =&gt; void as (d: Dog) =&gt; void', 'Both', 'Neither'], answer: 1, explain: 'A function that handles any Animal can certainly handle a Dog.' },
    { q: 'Why can assigning <code>Dog[]</code> to <code>Animal[]</code> go wrong?', options: ['It cannot', 'Code may push a non-Dog into it', 'Arrays are invariant', 'Dog has more properties'], answer: 1, explain: 'TypeScript allows it for convenience; readonly arrays avoid the risk.' },
    { q: 'What does <code>interface Box&lt;in out T&gt;</code> declare?', options: ['Covariance', 'Contravariance', 'Invariance', 'Nothing'], answer: 2, explain: 'in out means T is both read and written.' }
  ],
  project: {
    id: 'va-project',
    title: 'Project: A safe event bus',
    instructions: `<p>Build a typed event bus where variance keeps handlers honest:</p>
      <ul>
        <li><code>type Handler&lt;in T&gt; = (event: T) =&gt; void</code>.</li>
        <li><code>class Bus&lt;E&gt;</code> with <code>on(handler: Handler&lt;E&gt;): () =&gt; void</code> (returns an unsubscribe function), <code>emit(event: E): number</code> (returns how many handlers ran) and <code>count(): number</code>.</li>
        <li>Because handlers are contravariant, a <code>Bus&lt;ClickEvent&gt;</code> must accept a handler for any <code>UIEvent</code>, but a <code>Bus&lt;UIEvent&gt;</code> must reject a handler that needs a <code>ClickEvent</code>.</li>
      </ul>`,
    starter: ts`interface UIEvent { type: string; time: number }
interface ClickEvent extends UIEvent { x: number; y: number }

type Handler<in T> = (event: T) => void;
`,
    hint: 'Store handlers in a Set<Handler<E>>. on: this.handlers.add(h); return () => { this.handlers.delete(h); }.',
    solution: ts`interface UIEvent { type: string; time: number }
interface ClickEvent extends UIEvent { x: number; y: number }

type Handler<in T> = (event: T) => void;

class Bus<E> {
  private handlers = new Set<Handler<E>>();

  on(handler: Handler<E>): () => void {
    this.handlers.add(handler);
    return () => { this.handlers.delete(handler); };
  }

  emit(event: E): number {
    for (const h of this.handlers) h(event);
    return this.handlers.size;
  }

  count(): number {
    return this.handlers.size;
  }
}`,
    tests: ts`
const clicks = new Bus<ClickEvent>();
const log: string[] = [];
const offAny = clicks.on((e: UIEvent) => log.push("any " + e.type));
clicks.on((e) => log.push("at " + e.x + "," + e.y));
test('emit', () => {
  assertEqual(clicks.emit({ type: "click", time: 1, x: 3, y: 4 }), 2);
  assertEqual(log, ["any click", "at 3,4"]);
});
test('unsubscribe', () => {
  offAny();
  assertEqual([clicks.count(), clicks.emit({ type: "click", time: 2, x: 0, y: 0 })], [1, 1]);
});
// @check: handlers for a narrower event are rejected
const ui = new Bus<UIEvent>();
// @ts-expect-error
() => { ui.on((e: ClickEvent) => e.x); };
// @end
`
  }
});

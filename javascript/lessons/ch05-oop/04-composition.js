window.LESSONS.push({
  id: 'composition',
  title: 'Composition vs Inheritance',
  summary: 'Build objects from small, reusable parts instead of deep class trees: has-a versus is-a, factory functions, mixins, and delegation.',
  sections: [
    {
      heading: 'is-a and has-a',
      html: `
        <p>There are two ways to reuse behavior between kinds of objects:</p>
        <ul>
          <li><b>Inheritance</b> ("is-a"): a <code>Dog</code> <i>is an</i> <code>Animal</code>, so it extends it and gets everything the parent has.</li>
          <li><b>Composition</b> ("has-a"): a <code>Car</code> <i>has an</i> <code>Engine</code> and <i>has</i> <code>Wheels</code>. It is built from parts and asks them to do the work.</li>
        </ul>
        <p>Inheritance is great for small, stable "is-a" relationships. But deep trees become rigid: what if you need a robot dog that barks but does not eat? The well-known advice is <b>"favor composition over inheritance"</b>.</p>`
    },
    {
      heading: 'The trouble with deep hierarchies',
      html: `
        <p>A class hierarchy forces you to decide, up front, one single way to group things. Real requirements cut across those groups. You end up either copying code between branches or pushing everything up into a giant base class that every child carries around (the "gorilla and banana" problem: you wanted a banana but got the gorilla holding it, and the whole jungle).</p>`,
      examples: [
        {
          code: `class Animal { eat() { return "eating"; } }
class Dog extends Animal { bark() { return "woof"; } }
class Robot { charge() { return "charging"; } }

// A RobotDog should bark and charge, but not eat. Which class should it extend?
// Extending Dog gives it eat(). Extending Robot loses bark(). Neither fits.
console.log("This is where composition helps.");`
        }
      ]
    },
    {
      heading: 'Composing behaviors with factory functions',
      html: `
        <p>Instead of classes, write small functions that each add one ability, and a <b>factory function</b> that combines the ones you need into a plain object. Each ability can be tested and reused alone.</p>`,
      examples: [
        {
          code: `const canBark = (state) => ({ bark: () => state.name + " says woof" });
const canEat = (state) => ({ eat: (food) => state.name + " eats " + food });
const canCharge = (state) => ({ charge: () => { state.battery = 100; return state.name + " is charged"; } });

function createDog(name) {
  const state = { name };
  return { ...canBark(state), ...canEat(state) };
}
function createRobotDog(name) {
  const state = { name, battery: 20 };
  return { ...canBark(state), ...canCharge(state) };
}

const rex = createDog("Rex");
const robo = createRobotDog("RX-9");
console.log(rex.bark(), "|", rex.eat("bones"));
console.log(robo.bark(), "|", robo.charge(), "|", typeof robo.eat);`
        }
      ]
    },
    {
      heading: 'Mixins with classes',
      html: `
        <p>If you prefer classes, a <b>mixin</b> is a function that takes a class and returns a new class extending it with extra methods. You can stack several. Or copy methods onto a prototype with <code>Object.assign</code>. Mixins are a middle ground: still inheritance under the hood, but built from small pieces.</p>`,
      examples: [
        {
          code: `const Serializable = (Base) => class extends Base {
  toJSON() { return JSON.stringify({ ...this }); }
};
const Timestamped = (Base) => class extends Base {
  touch() { this.updatedAt = "2025-01-01"; return this; }
};

class Note { constructor(text) { this.text = text; } }
class SmartNote extends Serializable(Timestamped(Note)) {}

const n = new SmartNote("Buy milk").touch();
console.log(n.toJSON());`
        }
      ]
    },
    {
      heading: 'Delegation: forwarding to a part',
      html: `
        <p>With composition, the outer object keeps its parts as properties and <b>delegates</b>: its own methods call the part's methods. Callers only see a small, clear interface, and you can swap a part (for example, a fake engine in tests) without touching the outer object.</p>`,
      examples: [
        {
          code: `class Engine {
  start() { return "vroom"; }
}
class ElectricEngine {
  start() { return "hum"; }
}
class Car {
  constructor(engine) { this.engine = engine; }   // the car HAS an engine
  drive() { return "Driving: " + this.engine.start(); }
}
console.log(new Car(new Engine()).drive());
console.log(new Car(new ElectricEngine()).drive());   // swap the part, same Car`
        }
      ],
      tip: 'Passing parts in through the constructor (like the engine above) is called dependency injection. It makes code much easier to test.'
    }
  ],
  exercises: [
    {
      id: 'comp-abilities',
      title: 'Compose a character',
      instructions: `<p>Write three ability functions, <code>canWalk(state)</code>, <code>canSwim(state)</code> and <code>canFly(state)</code>, each returning an object with one method (<code>walk()</code>, <code>swim()</code>, <code>fly()</code>) that returns <code>state.name + " walks"</code> (or swims, or flies). Then write <code>createDuck(name)</code> that can do all three, and <code>createFish(name)</code> that can only swim.</p>`,
      starter: `const canWalk = (state) => ({});
const canSwim = (state) => ({});
const canFly = (state) => ({});

function createDuck(name) {

}

function createFish(name) {

}`,
      hint: 'const canWalk = (state) => ({ walk: () => state.name + " walks" }); and createDuck: const state = { name }; return { ...canWalk(state), ...canSwim(state), ...canFly(state) };',
      solution: `const canWalk = (state) => ({ walk: () => state.name + " walks" });
const canSwim = (state) => ({ swim: () => state.name + " swims" });
const canFly = (state) => ({ fly: () => state.name + " flies" });

function createDuck(name) {
  const state = { name };
  return { ...canWalk(state), ...canSwim(state), ...canFly(state) };
}

function createFish(name) {
  const state = { name };
  return { ...canSwim(state) };
}`,
      tests: `
        test('a duck does it all', () => { const d = createDuck('Don'); assertEqual([d.walk(), d.swim(), d.fly()], ['Don walks', 'Don swims', 'Don flies']); });
        test('a fish only swims', () => { const f = createFish('Nemo'); assertEqual(f.swim(), 'Nemo swims'); assertEqual(f.fly, undefined); assertEqual(f.walk, undefined); });
      `
    },
    {
      id: 'comp-delegate',
      title: 'Delegate to a logger',
      instructions: `<p>Write a class <code>OrderService</code> whose constructor takes a <code>logger</code> object (anything with a <code>log(message)</code> method). Its method <code>place(item)</code> returns <code>"ordered " + item</code> and calls <code>logger.log("placed " + item)</code>.</p>`,
      starter: `class OrderService {

}`,
      hint: 'constructor(logger) { this.logger = logger; } place(item) { this.logger.log("placed " + item); return "ordered " + item; }',
      solution: `class OrderService {
  constructor(logger) { this.logger = logger; }
  place(item) {
    this.logger.log("placed " + item);
    return "ordered " + item;
  }
}`,
      tests: `
        test('returns the order', () => assertEqual(new OrderService({ log() {} }).place('tea'), 'ordered tea'));
        test('uses the injected logger', () => {
          const messages = [];
          const fakeLogger = { log: (m) => messages.push(m) };
          new OrderService(fakeLogger).place('cake');
          assertEqual(messages, ['placed cake']);
        });
      `
    },
    {
      id: 'comp-mixin',
      title: 'A class mixin',
      instructions: `<p>Write a mixin <code>Comparable(Base)</code> that adds two methods to any class that has a <code>value</code> property: <code>compareTo(other)</code> returns a negative number, 0 or a positive number (<code>this.value - other.value</code>), and <code>isBiggerThan(other)</code> returns a boolean. Then use it: <code>class Score extends Comparable(Object)</code> with a constructor that sets <code>this.value</code>.</p>`,
      starter: `const Comparable = (Base) => class extends Base {

};

class Score extends Comparable(Object) {

}`,
      hint: 'Inside the mixin: compareTo(other) { return this.value - other.value; } isBiggerThan(other) { return this.compareTo(other) > 0; }. Score: constructor(value) { super(); this.value = value; }',
      solution: `const Comparable = (Base) => class extends Base {
  compareTo(other) { return this.value - other.value; }
  isBiggerThan(other) { return this.compareTo(other) > 0; }
};

class Score extends Comparable(Object) {
  constructor(value) {
    super();
    this.value = value;
  }
}`,
      tests: `
        test('compareTo', () => { assertEqual(new Score(5).compareTo(new Score(3)), 2); assertEqual(new Score(3).compareTo(new Score(3)), 0); });
        test('isBiggerThan', () => { assertEqual(new Score(9).isBiggerThan(new Score(1)), true); assertEqual(new Score(1).isBiggerThan(new Score(9)), false); });
        test('sorting with compareTo', () => assertEqual([new Score(3), new Score(1), new Score(2)].sort((a, b) => a.compareTo(b)).map((s) => s.value), [1, 2, 3]));
      `
    }
  ],
  mistakes: [
    'Building deep class trees "just in case". Start flat; add inheritance only for real is-a relationships.',
    'Putting unrelated helpers in a base class so every child can reach them.',
    'Creating objects inside a class (like <code>new Engine()</code> in Car\'s constructor) so they can never be swapped or faked in tests.',
    'Overusing mixins until nobody knows where a method comes from.'
  ],
  recap: [
    'Inheritance models "is-a"; composition models "has-a".',
    'Prefer composition: build objects from small abilities with factory functions.',
    'Class mixins (functions that extend a class) let you stack small pieces of behavior.',
    'Delegation and dependency injection make parts swappable and code easy to test.'
  ],
  project: {
    id: 'comp-project',
    title: 'Project: A game character builder',
    instructions: `<p>Write <code>createCharacter(name, abilities)</code>. <code>abilities</code> is an array of strings from <code>"health"</code>, <code>"attack"</code> and <code>"heal"</code>. The character object always has <code>name</code> and <code>describe()</code> (returns <code>name + ": " + abilities.join(", ")</code>), plus methods only for the abilities it has:</p>
      <ul>
        <li><code>health</code>: adds <code>hp()</code> (starts at 100) and <code>takeDamage(n)</code> (never below 0).</li>
        <li><code>attack</code>: adds <code>attack(target)</code>, which calls <code>target.takeDamage(10)</code> and returns <code>name + " hits " + target.name</code>.</li>
        <li><code>heal</code>: adds <code>heal(target)</code>, which adds 15 hp to the target (never above 100). The target must have <code>health</code>.</li>
      </ul>
      <p>Hint: keep a shared <code>state</code> object, and let <code>heal</code> call a method like <code>receiveHealing(n)</code> that the health ability provides.</p>`,
    starter: `function createCharacter(name, abilities) {

}`,
    hint: 'const state = { name, hp: 100 }; const parts = { health: () => ({ hp: () => state.hp, takeDamage(n) { state.hp = Math.max(0, state.hp - n); }, receiveHealing(n) { state.hp = Math.min(100, state.hp + n); } }), ... }. Then Object.assign({ name, describe }, ...abilities.map((a) => parts[a]()))',
    solution: `function createCharacter(name, abilities) {
  const state = { hp: 100 };
  const parts = {
    health: () => ({
      hp: () => state.hp,
      takeDamage(n) { state.hp = Math.max(0, state.hp - n); },
      receiveHealing(n) { state.hp = Math.min(100, state.hp + n); }
    }),
    attack: () => ({
      attack(target) { target.takeDamage(10); return name + " hits " + target.name; }
    }),
    heal: () => ({
      heal(target) { target.receiveHealing(15); }
    })
  };
  const base = { name, describe: () => name + ": " + abilities.join(", ") };
  return Object.assign(base, ...abilities.map((a) => parts[a]()));
}`,
    tests: `
      test('describe', () => assertEqual(createCharacter('Ann', ['health', 'attack']).describe(), 'Ann: health, attack'));
      test('attack lowers hp', () => {
        const a = createCharacter('Ann', ['health', 'attack']);
        const b = createCharacter('Bo', ['health']);
        assertEqual(a.attack(b), 'Ann hits Bo');
        assertEqual(b.hp(), 90);
      });
      test('hp never below 0', () => { const b = createCharacter('Bo', ['health']); b.takeDamage(500); assertEqual(b.hp(), 0); });
      test('heal adds 15, max 100', () => {
        const medic = createCharacter('Med', ['heal']);
        const b = createCharacter('Bo', ['health']);
        b.takeDamage(30); medic.heal(b); assertEqual(b.hp(), 85);
        medic.heal(b); assertEqual(b.hp(), 100);
      });
      test('only the chosen abilities exist', () => { const m = createCharacter('Med', ['heal']); assertEqual(m.attack, undefined); assertEqual(m.hp, undefined); });
    `,
    stretch: ['Add a <code>"shield"</code> ability that halves incoming damage, by wrapping <code>takeDamage</code>.']
  },
  quiz: [
    { q: 'Which describes composition?', options: ['A Dog is an Animal', 'A Car has an Engine', 'A Square is a Shape', 'A Cat extends Pet'], answer: 1, explain: 'Composition is has-a.' },
    { q: 'What is a class mixin in JavaScript?', options: ['A CSS feature', 'A function that takes a class and returns an extended class', 'A private field', 'A kind of loop'], answer: 1, explain: 'const M = (Base) => class extends Base { ... }' },
    { q: 'Why pass an engine into the Car constructor instead of creating it inside?', options: ['It is faster', 'So it can be swapped or faked in tests', 'JavaScript requires it', 'To make it private'], answer: 1, explain: 'This is dependency injection.' },
    { q: 'What does "favor composition over inheritance" warn against?', options: ['Using functions', 'Rigid, deep class hierarchies', 'Using objects', 'Small classes'], answer: 1, explain: 'Deep trees are hard to change.' }
  ]
});

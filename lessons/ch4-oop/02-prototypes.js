window.LESSONS.push({
  id: 'prototypes',
  title: 'Prototypes & Inheritance',
  summary: 'The hidden mechanism behind classes: objects that borrow from other objects.',
  sections: [
    {
      heading: 'Objects can have a parent',
      html: `
        <p>Every object in JavaScript has a hidden link to another object called its <b>prototype</b>. When you ask for a property that the object does not have, JavaScript <b>follows the link</b> and looks in the prototype. If it is not there, it looks in the prototype's prototype, and so on. This is the <b>prototype chain</b>. It ends at <code>null</code>.</p>
        <p>That is how every array can use <code>.map</code>: the method lives once on <code>Array.prototype</code>, and all arrays link to it.</p>`,
      examples: [
        {
          code: `const animal = {
  eats: true,
  describe() { return this.name + " eats: " + this.eats; }
};

const dog = Object.create(animal);   // dog's parent is animal
dog.name = "Rex";

console.log(dog.eats);          // true (found on the parent)
console.log(dog.describe());    // "Rex eats: true"
console.log(Object.getPrototypeOf(dog) === animal);   // true
console.log(Object.hasOwn(dog, "eats"));              // false, it is inherited`
        }
      ]
    },
    {
      heading: 'Constructor functions',
      html: `
        <p>Before the <code>class</code> keyword existed, people used a normal function called with <code>new</code>. Every function has a <code>prototype</code> property: objects made with <code>new</code> link to it. Methods put there are <b>shared</b>, not copied for each object.</p>`,
      examples: [
        {
          code: `function Person(name) {
  this.name = name;
}

Person.prototype.greet = function () {
  return "Hi, I am " + this.name;
};

const a = new Person("Ada");
const b = new Person("Ben");

console.log(a.greet());
console.log(a.greet === b.greet);   // true: one shared function
console.log(a instanceof Person);   // true`
        }
      ]
    },
    {
      heading: 'Classes are the friendly version',
      html: `
        <p>A <code>class</code> is mostly <b>nicer syntax</b> for the same prototype system. Methods you write in a class go onto the class's <code>prototype</code>, and <code>extends</code> links one prototype to another.</p>`,
      examples: [
        {
          code: `class Animal {
  constructor(name) { this.name = name; }
  speak() { return this.name + " makes a sound"; }
}

class Dog extends Animal {
  speak() { return this.name + " barks"; }
}

const rex = new Dog("Rex");
console.log(rex.speak());
console.log(typeof Animal);                              // "function"
console.log(Object.getPrototypeOf(Dog) === Animal);      // true
console.log(Object.getPrototypeOf(rex) === Dog.prototype); // true`
        }
      ]
    },
    {
      heading: 'Adding to built-ins (and why to be careful)',
      html: `
        <p>Because everything shares prototypes, you <b>can</b> add methods to built-ins like <code>Array.prototype</code>. It is a fun way to see how things work, but in real projects it is a bad idea: it can clash with future JavaScript features and with other people's code. Here we only peek.</p>`,
      examples: [
        {
          code: `Array.prototype.last = function () {
  return this[this.length - 1];
};
console.log([1, 2, 3].last());   // 3

// look at the chain of an array
let obj = [];
const chain = [];
while (obj) {
  chain.push(obj.constructor.name);
  obj = Object.getPrototypeOf(obj);
}
console.log(chain);   // ["Array", "Object"]`
        }
      ],
      tip: 'Do not modify built-in prototypes in real code. Write a normal function like <code>last(array)</code> instead.'
    }
  ],
  exercises: [
    {
      id: 'proto-create',
      title: 'Create with a parent',
      instructions: `<p>Finish <code>makeBird(name)</code>. It must return an object created with <code>Object.create(flyer)</code> (so its parent is the <code>flyer</code> object) that has its own <code>name</code> property. Then <code>makeBird("Tweety").fly()</code> should work through the chain.</p>`,
      starter: `const flyer = {
  fly() {
    return this.name + " is flying";
  }
};

function makeBird(name) {

}`,
      hint: 'const bird = Object.create(flyer); bird.name = name; return bird;',
      solution: `const flyer = {
  fly() {
    return this.name + " is flying";
  }
};

function makeBird(name) {
  const bird = Object.create(flyer);
  bird.name = name;
  return bird;
}`,
      tests: `
        test('the bird can fly', () => assertEqual(makeBird('Tweety').fly(), 'Tweety is flying'));
        test('the parent is flyer', () => assertEqual(Object.getPrototypeOf(makeBird('x')) === flyer, true));
        test('fly is inherited, not copied', () => assertEqual(Object.hasOwn(makeBird('x'), 'fly'), false));
      `
    },
    {
      id: 'proto-constructor',
      title: 'Shared methods',
      instructions: `<p>Write a constructor function <code>Counter</code>. It sets <code>this.count = 0</code>. Add the methods <code>increment()</code> (adds one and returns <code>this</code>) and <code>value()</code> (returns the count) to <code>Counter.prototype</code>, so all counters <b>share</b> them.</p>`,
      starter: `function Counter() {

}

// add increment and value to Counter.prototype`,
      hint: 'Counter.prototype.increment = function () { this.count++; return this; };',
      solution: `function Counter() {
  this.count = 0;
}

Counter.prototype.increment = function () {
  this.count++;
  return this;
};

Counter.prototype.value = function () {
  return this.count;
};`,
      tests: `
        test('starts at zero', () => assertEqual(new Counter().value(), 0));
        test('increment can be chained', () => assertEqual(new Counter().increment().increment().value(), 2));
        test('methods are shared between counters', () => assertEqual(new Counter().increment === new Counter().increment, true));
        test('counters are independent', () => { const a = new Counter(); const b = new Counter(); a.increment(); assertEqual(b.value(), 0); });
      `
    },
    {
      id: 'proto-extends',
      title: 'Extend a class',
      instructions: `<p>The class <code>Shape</code> has a method <code>describe()</code> that uses <code>this.area()</code>. Write <code>Square extends Shape</code> with a constructor taking <code>side</code>, and an <code>area()</code> method. Then <code>new Square(3).describe()</code> should return <code>"Area: 9"</code>.</p>`,
      starter: `class Shape {
  describe() {
    return "Area: " + this.area();
  }
}

class Square extends Shape {

}`,
      hint: 'constructor(side) { super(); this.side = side; } and area() { return this.side * this.side; }',
      solution: `class Shape {
  describe() {
    return "Area: " + this.area();
  }
}

class Square extends Shape {
  constructor(side) {
    super();
    this.side = side;
  }

  area() {
    return this.side * this.side;
  }
}`,
      tests: `
        test('describe uses the child area', () => assertEqual(new Square(3).describe(), 'Area: 9'));
        test('a Square is a Shape', () => assertEqual(new Square(1) instanceof Shape, true));
        test('area', () => assertEqual(new Square(5).area(), 25));
      `
    },
    {
      id: 'proto-chain',
      title: 'Walk the chain',
      instructions: `<p>Finish <code>chainLength(obj)</code>. It returns how many objects are in the prototype chain of <code>obj</code>, <b>not counting</b> <code>obj</code> itself. A plain <code>{}</code> has 1 (just <code>Object.prototype</code>). Use a loop with <code>Object.getPrototypeOf</code>.</p>`,
      starter: `function chainLength(obj) {

}`,
      hint: 'let count = 0; let current = Object.getPrototypeOf(obj); while (current !== null) { count++; current = Object.getPrototypeOf(current); } return count;',
      solution: `function chainLength(obj) {
  let count = 0;
  let current = Object.getPrototypeOf(obj);
  while (current !== null) {
    count++;
    current = Object.getPrototypeOf(current);
  }
  return count;
}`,
      tests: `
        test('a plain object has 1', () => assertEqual(chainLength({}), 1));
        test('an array has 2', () => assertEqual(chainLength([]), 2));
        test('an object with no parent has 0', () => assertEqual(chainLength(Object.create(null)), 0));
        test('a deeper chain', () => { const a = {}; const b = Object.create(a); const c = Object.create(b); assertEqual(chainLength(c), 3); });
      `
    }
  ],
  mistakes: [
    'Putting methods inside the constructor (<code>this.fn = function...</code>). Every object gets its own copy. Use the prototype or a class.',
    'Forgetting <code>new</code> when calling a constructor function, which makes <code>this</code> the wrong object.',
    'Changing <code>Object.prototype</code> or other built-ins. It affects every object in your program.'
  ],
  recap: [
    'Every object links to a <b>prototype</b>. Missing properties are searched up the <b>prototype chain</b>.',
    '<code>Object.create(parent)</code> makes an object with a chosen parent. Constructor functions use <code>Fn.prototype</code> for shared methods.',
    '<code>class</code> and <code>extends</code> are friendlier syntax over the same prototypes. Do not change built-in prototypes in real projects.'
  ],
  quiz: [
    {
      q: 'What happens when you read a property that an object does not have?',
      options: ['You always get undefined right away', 'JavaScript searches the prototype chain', 'An error is thrown', 'The property is created'],
      answer: 1,
      explain: 'JavaScript walks up the prototype chain looking for the property. Only if it is not found anywhere does it give undefined.'
    },
    {
      q: 'Where do methods written inside a <code>class</code> body end up?',
      options: ['On every instance', 'On the class\'s prototype', 'On the global object', 'Nowhere, they are inlined'],
      answer: 1,
      explain: 'Class methods live once on ClassName.prototype and are shared by all instances.'
    },
    {
      q: 'What does <code>Object.create(parent)</code> do?',
      options: ['Copies parent', 'Makes a new empty object whose prototype is parent', 'Deletes parent', 'Freezes parent'],
      answer: 1,
      explain: 'The new object starts empty but inherits everything from parent through the chain.'
    },
    {
      q: 'What is at the very end of every prototype chain?',
      options: ['Object', 'Function', 'null', 'undefined'],
      answer: 2,
      explain: 'The chain ends when a prototype is null. Object.prototype is the last real object, and its own prototype is null.'
    }
  ],
  project: {
    id: 'prototypes-project',
    title: 'Project: Zoo with a class family',
    instructions: `<p>Build a small family of classes that share behavior through inheritance.</p>
      <ul>
        <li><code>Animal</code>: constructor takes <code>name</code> and <code>sound</code>. <code>speak()</code> returns <code>"NAME says SOUND"</code>. <code>toString()</code> returns <code>"Animal: NAME"</code>.</li>
        <li><code>Dog extends Animal</code>: the sound is always <code>"woof"</code>, so the constructor takes only <code>name</code>. It adds <code>fetch()</code> returning <code>"NAME fetches the ball"</code>.</li>
        <li><code>Cat extends Animal</code>: sound <code>"meow"</code>. It overrides <code>speak()</code> to return <b>the original text plus</b> <code>" (and ignores you)"</code>, using <code>super.speak()</code>.</li>
        <li><code>Zoo</code>: has <code>animals</code> (starts empty), <code>add(animal)</code> returning the zoo, and <code>chorus()</code> that returns an array of every animal's <code>speak()</code> result.</li>
      </ul>`,
    starter: `class Animal {

}

class Dog extends Animal {

}

class Cat extends Animal {

}

class Zoo {

}`,
    hint: 'Cat.speak(): return super.speak() + " (and ignores you)". Dog constructor: super(name, "woof").',
    solution: `class Animal {
  constructor(name, sound) {
    this.name = name;
    this.sound = sound;
  }

  speak() {
    return this.name + " says " + this.sound;
  }

  toString() {
    return "Animal: " + this.name;
  }
}

class Dog extends Animal {
  constructor(name) {
    super(name, "woof");
  }

  fetch() {
    return this.name + " fetches the ball";
  }
}

class Cat extends Animal {
  constructor(name) {
    super(name, "meow");
  }

  speak() {
    return super.speak() + " (and ignores you)";
  }
}

class Zoo {
  constructor() {
    this.animals = [];
  }

  add(animal) {
    this.animals.push(animal);
    return this;
  }

  chorus() {
    return this.animals.map((a) => a.speak());
  }
}`,
    tests: `
      test('Animal speaks', () => assertEqual(new Animal('Cow', 'moo').speak(), 'Cow says moo'));
      test('toString', () => assertEqual(String(new Animal('Cow', 'moo')), 'Animal: Cow'));
      test('Dog says woof', () => assertEqual(new Dog('Rex').speak(), 'Rex says woof'));
      test('Dog can fetch', () => assertEqual(new Dog('Rex').fetch(), 'Rex fetches the ball'));
      test('Dog is an Animal', () => assertEqual(new Dog('Rex') instanceof Animal, true));
      test('Cat overrides speak', () => assertEqual(new Cat('Tom').speak(), 'Tom says meow (and ignores you)'));
      test('Cat is an Animal too', () => assertEqual(new Cat('Tom') instanceof Animal, true));
      test('Cat does not have fetch', () => assertEqual(typeof new Cat('Tom').fetch, 'undefined'));
      test('speak is shared on the prototype', () => assertEqual(new Dog('a').speak === new Dog('b').speak, true));
      test('Zoo chorus', () => assertEqual(new Zoo().add(new Dog('Rex')).add(new Cat('Tom')).chorus(), ['Rex says woof', 'Tom says meow (and ignores you)']));
      test('Zoo starts empty', () => assertEqual(new Zoo().chorus(), []));
    `,
    stretch: [
      'Add a <code>Bird</code> class with a <code>fly()</code> method.',
      'Add <code>Zoo.prototype.find(name)</code> that returns the animal with that name.'
    ]
  }
});

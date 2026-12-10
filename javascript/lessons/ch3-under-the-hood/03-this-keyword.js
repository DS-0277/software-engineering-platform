window.LESSONS.push({
  id: 'this-keyword',
  title: 'The this Keyword',
  summary: 'What this points to, why it sometimes goes missing, and how to fix it.',
  sections: [
    {
      heading: 'this means "who is calling me?"',
      html: `
        <p>Inside a function, <code>this</code> is a special word that points to <b>the object the function was called on</b>. The rule is simple: look at <b>what is to the left of the dot</b> when the function is called.</p>
        <p>In <code>user.sayHi()</code>, the thing to the left of the dot is <code>user</code>, so <code>this</code> is <code>user</code>.</p>`,
      examples: [
        {
          code: `const user = {
  name: "Ada",
  sayHi() {
    return "Hi, I am " + this.name;
  }
};

console.log(user.sayHi());   // "Hi, I am Ada"

const other = { name: "Ben", sayHi: user.sayHi };
console.log(other.sayHi());  // "Hi, I am Ben" (same function, different this)`
        }
      ]
    },
    {
      heading: 'When this goes missing',
      html: `
        <p>If you take a method out of its object and call it alone, there is nothing left of the dot. In strict mode (the modern default for classes and modules), <code>this</code> becomes <code>undefined</code>, and reading a property from it crashes.</p>
        <p>This often happens when you pass a method as a <b>callback</b>. The example below uses <code>try...catch</code> only to show the crash without stopping the page: <code>try</code> runs the code, and if it crashes, <code>catch</code> runs instead. Lesson 3.4 explains it in full.</p>`,
      examples: [
        {
          code: `'use strict';
const counter = {
  count: 0,
  increment() {
    this.count++;
  }
};

const detached = counter.increment;
try {
  detached();                // no object to the left of the dot
} catch (error) {
  console.log("Crash:", error.constructor.name);
}`
        }
      ],
      tip: 'Hint for debugging: if you see "Cannot read properties of undefined", check whether <code>this</code> lost its object.'
    },
    {
      heading: 'Fixing it: bind, call, apply',
      html: `
        <p>You can set <code>this</code> yourself:</p>
        <ul>
          <li><code>fn.call(obj, a, b)</code> runs <code>fn</code> now with <code>this = obj</code></li>
          <li><code>fn.apply(obj, [a, b])</code> is the same, with arguments in an array</li>
          <li><code>fn.bind(obj)</code> returns a <b>new function</b> that is permanently tied to <code>obj</code></li>
        </ul>`,
      examples: [
        {
          code: `function introduce(greeting, punctuation) {
  return greeting + ", I am " + this.name + punctuation;
}

const ada = { name: "Ada" };

console.log(introduce.call(ada, "Hello", "!"));
console.log(introduce.apply(ada, ["Hi", "."]));

const adaIntro = introduce.bind(ada);
console.log(adaIntro("Hey", "?"));`
        }
      ]
    },
    {
      heading: 'Arrow functions and this',
      html: `
        <p>Arrow functions are different: they <b>do not have their own <code>this</code></b>. They use the <code>this</code> from the place where they were written. This is great for callbacks inside methods, and a bad idea for the methods themselves.</p>`,
      examples: [
        {
          code: `const team = {
  name: "Rockets",
  players: ["Al", "Bo"],
  list() {
    // arrow function: keeps this = team
    return this.players.map((p) => p + " plays for " + this.name);
  }
};
console.log(team.list());

const broken = {
  name: "Oops",
  // arrow as a method: this is NOT the object
  hello: () => typeof this
};
console.log(broken.hello());   // not "object" with a name`
        }
      ],
      tip: 'Rule of thumb: use <b>normal method syntax</b> for object methods, and <b>arrow functions</b> for small callbacks inside them.'
    },
    {
      heading: 'this in classes and with new',
      html: `
        <p><i>Preview:</i> a <b>class</b> is a blueprint for making objects, and <code>new</code> builds one. Lesson 4.1 teaches classes properly. Here we only look at what <code>this</code> means inside them.</p>
        <p>In a class (or a constructor function called with <code>new</code>), <code>this</code> is the <b>new object being built</b>. Class methods follow the same dot rule, so passing them as callbacks loses <code>this</code> unless you bind or use an arrow function.</p>`,
      examples: [
        {
          code: `class Button {
  constructor(label) {
    this.label = label;
    this.click = this.click.bind(this);   // tie it to this button
  }
  click() {
    return "Clicked " + this.label;
  }
}

const b = new Button("Save");
const handler = b.click;       // detached, but bound
console.log(handler());        // "Clicked Save"`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'this-method',
      title: 'Write a method',
      instructions: `<p>Finish the <code>rectangle</code> object. Add two methods that use <code>this</code>: <code>area()</code> (width times height) and <code>describe()</code> (returns text like <code>"4 x 5"</code>).</p>`,
      starter: `const rectangle = {
  width: 4,
  height: 5,
  // add area() and describe() here
};`,
      hint: 'area() { return this.width * this.height; } and describe() { return this.width + " x " + this.height; }',
      solution: `const rectangle = {
  width: 4,
  height: 5,
  area() {
    return this.width * this.height;
  },
  describe() {
    return this.width + " x " + this.height;
  }
};`,
      tests: `
        test('area is 20', () => assertEqual(rectangle.area(), 20));
        test('describe', () => assertEqual(rectangle.describe(), '4 x 5'));
        test('methods use this (change the size)', () => { rectangle.width = 10; assertEqual(rectangle.area(), 50); rectangle.width = 4; });
        test('uses this', () => assert(source.includes('this.width'), 'Use this.width inside the methods.'));
      `
    },
    {
      id: 'this-bind',
      title: 'Bind it',
      instructions: `<p>The <code>greeter</code> object loses its <code>this</code> when the method is stored in <code>detached</code>. Fix the line so that <code>detached()</code> returns <code>"Hello, Ada"</code>. Use <code>.bind</code>.</p>`,
      starter: `const greeter = {
  name: "Ada",
  greet() {
    return "Hello, " + this.name;
  }
};

// fix this line:
const detached = greeter.greet;`,
      hint: 'const detached = greeter.greet.bind(greeter);',
      solution: `const greeter = {
  name: "Ada",
  greet() {
    return "Hello, " + this.name;
  }
};

const detached = greeter.greet.bind(greeter);`,
      tests: `
        test('detached() still knows the name', () => assertEqual(detached(), 'Hello, Ada'));
        test('uses bind', () => assert(source.includes('.bind('), 'Use .bind(greeter).'));
      `
    },
    {
      id: 'this-call',
      title: 'Borrow a method',
      instructions: `<p>Finish <code>describePerson(person)</code>. It should use the existing function <code>fullName</code> (it relies on <code>this.first</code> and <code>this.last</code>) and returns its result for the given person. Use <code>.call</code>.</p>`,
      starter: `function fullName() {
  return this.first + " " + this.last;
}

function describePerson(person) {

}`,
      hint: 'return fullName.call(person);',
      solution: `function fullName() {
  return this.first + " " + this.last;
}

function describePerson(person) {
  return fullName.call(person);
}`,
      tests: `
        test('works for Ada', () => assertEqual(describePerson({ first: 'Ada', last: 'Lovelace' }), 'Ada Lovelace'));
        test('works for another person', () => assertEqual(describePerson({ first: 'Alan', last: 'Turing' }), 'Alan Turing'));
        test('uses call or apply', () => assert(/\\.(call|apply)\\(/.test(source), 'Use .call(person).'));
      `
    },
    {
      id: 'this-arrow',
      title: 'Arrow in a method',
      instructions: `<p>Finish the <code>cart</code> method <code>labels()</code>. It must return an array where each item is the text <code>"NAME: ITEM"</code>, using the cart's <code>name</code> property (for example <code>"Cart: apple"</code>). Use <code>map</code> with an <b>arrow function</b> so that <code>this</code> still points to the cart.</p>`,
      starter: `const cart = {
  name: "Cart",
  items: ["apple", "pear"],
  labels() {

  }
};`,
      hint: 'return this.items.map((item) => this.name + ": " + item);',
      solution: `const cart = {
  name: "Cart",
  items: ["apple", "pear"],
  labels() {
    return this.items.map((item) => this.name + ": " + item);
  }
};`,
      tests: `
        test('labels', () => assertEqual(cart.labels(), ['Cart: apple', 'Cart: pear']));
        test('follows a changed name', () => { cart.name = 'Bag'; assertEqual(cart.labels()[0], 'Bag: apple'); cart.name = 'Cart'; });
        test('uses an arrow function', () => assert(source.includes('=>'), 'Use an arrow function inside map.'));
      `
    }
  ],
  mistakes: [
    'Passing <code>obj.method</code> as a callback and expecting <code>this</code> to still be <code>obj</code>. Use <code>obj.method.bind(obj)</code> or <code>() =&gt; obj.method()</code>.',
    'Using an arrow function as an object method and expecting <code>this</code> to be the object.',
    'Using a normal <code>function</code> inside a method callback, where <code>this</code> is lost. An arrow function keeps it.'
  ],
  recap: [
    '<code>this</code> is decided by <b>how a function is called</b>: look left of the dot.',
    '<code>call</code>, <code>apply</code> and <code>bind</code> let you choose <code>this</code>.',
    'Arrow functions have no own <code>this</code>: they use the one from where they were written. In classes, <code>this</code> is the new object.'
  ],
  quiz: [
    {
      q: 'In <code>user.greet()</code>, what is <code>this</code> inside <code>greet</code>?',
      options: ['window', 'user', 'undefined', 'greet'],
      answer: 1,
      explain: 'The object left of the dot becomes this. Here that is user.'
    },
    {
      q: 'Which method creates a <b>new function</b> with <code>this</code> fixed?',
      options: ['call', 'apply', 'bind', 'new'],
      answer: 2,
      explain: 'bind returns a new function permanently tied to the chosen this. call and apply run the function immediately.'
    },
    {
      q: 'What is special about <code>this</code> in an arrow function?',
      options: ['It is always undefined', 'It is always the global object', 'It uses the this from where the arrow was written', 'It cannot be used'],
      answer: 2,
      explain: 'Arrow functions have no this of their own. They borrow it from the surrounding code.'
    },
    {
      q: 'You pass <code>user.greet</code> (without brackets) to another function that will call it later. Why might it fail to say the user name?',
      options: ['It is too slow', 'The method is detached, so this is not user', 'greet must be async', 'It would work fine'],
      answer: 1,
      explain: 'Passing user.greet passes only the function. When it runs later nothing is left of the dot, so this is lost.'
    }
  ],
  project: {
    id: 'this-keyword-project',
    title: 'Project: Stopwatch and event emitter',
    instructions: `<p>Practice <code>this</code> by building two small objects.</p>
      <p><b>stopwatch</b> (an object with methods): it has <code>seconds: 0</code> and these methods:</p>
      <ul>
        <li><code>tick()</code> adds 1 second and returns <code>this</code> so calls can be <b>chained</b> (<code>stopwatch.tick().tick()</code>).</li>
        <li><code>reset()</code> sets the seconds back to 0 and returns <code>this</code>.</li>
        <li><code>display()</code> returns text like <code>"02:05"</code> (minutes and seconds, both with 2 digits).</li>
      </ul>
      <p><b>makeEmitter()</b>: returns an object where you can register listeners and fire events.</p>
      <ul>
        <li><code>on(name, fn)</code> remembers a listener for an event name and returns <code>this</code>.</li>
        <li><code>emit(name, ...args)</code> calls every listener for that name with the arguments, and returns <code>this</code>.</li>
      </ul>`,
    starter: `const stopwatch = {
  seconds: 0,
  // tick, reset, display
};

function makeEmitter() {
  return {
    listeners: {},
    // on, emit
  };
}`,
    hint: 'display: use Math.floor(this.seconds / 60) and this.seconds % 60, then String(n).padStart(2, "0"). on: (this.listeners[name] ??= []).push(fn); return this;',
    solution: `const stopwatch = {
  seconds: 0,
  tick() {
    this.seconds++;
    return this;
  },
  reset() {
    this.seconds = 0;
    return this;
  },
  display() {
    const minutes = String(Math.floor(this.seconds / 60)).padStart(2, "0");
    const secs = String(this.seconds % 60).padStart(2, "0");
    return minutes + ":" + secs;
  }
};

function makeEmitter() {
  return {
    listeners: {},
    on(name, fn) {
      (this.listeners[name] ??= []).push(fn);
      return this;
    },
    emit(name, ...args) {
      for (const fn of this.listeners[name] ?? []) {
        fn(...args);
      }
      return this;
    }
  };
}`,
    tests: `
      test('tick adds a second', () => { stopwatch.reset(); stopwatch.tick(); assertEqual(stopwatch.seconds, 1); });
      test('tick can be chained', () => { stopwatch.reset(); stopwatch.tick().tick().tick(); assertEqual(stopwatch.seconds, 3); });
      test('reset goes back to zero', () => { stopwatch.tick(); stopwatch.reset(); assertEqual(stopwatch.seconds, 0); });
      test('display at zero', () => { stopwatch.reset(); assertEqual(stopwatch.display(), '00:00'); });
      test('display with minutes and seconds', () => { stopwatch.reset(); for (let i = 0; i < 125; i++) stopwatch.tick(); assertEqual(stopwatch.display(), '02:05'); stopwatch.reset(); });
      test('emitter calls listeners', () => {
        const e = makeEmitter(); const got = [];
        e.on('hi', (name) => got.push('a' + name)).on('hi', (name) => got.push('b' + name));
        e.emit('hi', 'X');
        assertEqual(got, ['aX', 'bX']);
      });
      test('emitter only calls matching listeners', () => {
        const e = makeEmitter(); let calls = 0;
        e.on('a', () => calls++);
        e.emit('b'); e.emit('a');
        assertEqual(calls, 1);
      });
      test('emit with no listeners is fine and chains', () => { const e = makeEmitter(); assert(e.emit('nothing') === e, 'emit should return this'); });
      test('emitters are independent', () => { const a = makeEmitter(); const b = makeEmitter(); let n = 0; a.on('x', () => n++); b.emit('x'); assertEqual(n, 0); });
    `,
    stretch: [
      'Add <code>off(name, fn)</code> to remove a listener.',
      'Add <code>once(name, fn)</code> for a listener that runs only the first time.'
    ]
  }
});

window.LESSONS.push({
  id: 'scope-closures',
  title: 'Scope & Closures',
  summary: 'Where variables live, and how a function can remember its surroundings.',
  sections: [
    {
      heading: 'Scope: where a variable can be seen',
      html: `
        <p><b>Scope</b> means "the area of code where a variable is visible". Think of rooms in a house: you can see things in your own room and in the hallway outside, but not inside someone else's room.</p>
        <ul>
          <li><b>Global scope:</b> variables made outside everything. Visible everywhere.</li>
          <li><b>Function scope:</b> variables made inside a function. Only visible inside it.</li>
          <li><b>Block scope:</b> <code>let</code> and <code>const</code> inside <code>{ }</code> (an <code>if</code>, a loop) only live inside those curly brackets.</li>
        </ul>`,
      examples: [
        {
          code: `const world = "global";

function show() {
  const room = "inside the function";
  console.log(world);   // can see outside
  console.log(room);
}
show();

if (true) {
  const secret = "in a block";
}
console.log(typeof secret);   // "undefined": the block is closed`
        }
      ]
    },
    {
      heading: 'Looking up variables: the scope chain',
      html: `
        <p>When code uses a name, JavaScript looks in the <b>current</b> scope first, then the scope around it, then the next one out, all the way to global. This is the <b>scope chain</b>. If two scopes have the same name, the <b>inner one hides the outer one</b> (this is called <i>shadowing</i>).</p>`,
      examples: [
        {
          code: `const level = "outer";

function inner() {
  const level = "inner";   // hides the outer one
  console.log(level);      // "inner"
}

inner();
console.log(level);        // "outer", untouched`
        }
      ],
      tip: 'Old code uses <code>var</code>. It ignores blocks and is only function-scoped, which causes bugs. Always use <code>let</code> and <code>const</code>.'
    },
    {
      heading: 'Closures: functions with a memory',
      html: `
        <p>A <b>closure</b> is a function that <b>remembers the variables around where it was created</b>, even after the outer function has finished. This is not a special feature you turn on. It simply happens when a function is made inside another function.</p>
        <p>In the example below, <code>count</code> lives inside <code>makeCounter</code>. Nobody outside can touch it, yet the returned function keeps using it.</p>`,
      examples: [
        {
          code: `function makeCounter() {
  let count = 0;            // private variable
  return function () {
    count++;
    return count;
  };
}

const counterA = makeCounter();
const counterB = makeCounter();

console.log(counterA());   // 1
console.log(counterA());   // 2
console.log(counterB());   // 1  (its own separate count)`
        }
      ]
    },
    {
      heading: 'What closures are good for',
      html: `
        <ul>
          <li><b>Private data:</b> hide variables so only your functions can change them.</li>
          <li><b>Function factories:</b> make many customized functions from one recipe.</li>
          <li><b>Remembering state</b> inside callbacks (functions you hand to other code to run later, see Lesson 3.2) and, later, browser event handlers.</li>
        </ul>`,
      examples: [
        {
          code: `function multiplier(factor) {
  return (n) => n * factor;
}

const double = multiplier(2);
const triple = multiplier(3);
console.log(double(10));   // 20
console.log(triple(10));   // 30

function createWallet(start) {
  let money = start;
  return {
    add(n) { money += n; },
    balance() { return money; }
  };
}
const wallet = createWallet(10);
wallet.add(5);
console.log(wallet.balance());  // 15
console.log(wallet.money);      // undefined, it is private`
        }
      ]
    },
    {
      heading: 'The classic loop trap',
      html: `
        <p>With <code>let</code>, a loop makes a <b>fresh</b> variable for each round, so closures made inside the loop each remember their own value. (With the old <code>var</code>, they would all share one variable.)</p>`,
      examples: [
        {
          code: `const funcs = [];
for (let i = 0; i < 3; i++) {
  funcs.push(() => i);
}
console.log(funcs.map((f) => f()));   // [0, 1, 2]`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'sc-counter',
      title: 'Counter with a step',
      instructions: `<p>Finish <code>makeCounter(step)</code>. It returns a function. Each time you call that function, the counter goes up by <code>step</code> and the new total is returned. The first call returns <code>step</code>. Each counter has its own total.</p>`,
      starter: `function makeCounter(step) {

}`,
      hint: 'Make let total = 0 inside makeCounter, then return a function that does total += step and returns total.',
      solution: `function makeCounter(step) {
  let total = 0;
  return function () {
    total += step;
    return total;
  };
}`,
      tests: `
        test('counts by the step', () => { const c = makeCounter(5); assertEqual([c(), c(), c()], [5, 10, 15]); });
        test('counters are independent', () => { const a = makeCounter(1); const b = makeCounter(10); a(); a(); assertEqual(b(), 10); assertEqual(a(), 3); });
      `
    },
    {
      id: 'sc-adder',
      title: 'Function factory',
      instructions: `<p>Finish <code>makeAdder(n)</code>. It returns a function that adds <code>n</code> to whatever number it is given. So <code>makeAdder(5)(2)</code> is <code>7</code>.</p>`,
      starter: `function makeAdder(n) {

}`,
      hint: 'return (x) => x + n;',
      solution: `function makeAdder(n) {
  return (x) => x + n;
}`,
      tests: `
        test('makeAdder(5)(2) is 7', () => assertEqual(makeAdder(5)(2), 7));
        test('several adders at once', () => { const add1 = makeAdder(1); const add10 = makeAdder(10); assertEqual([add1(1), add10(1)], [2, 11]); });
        test('negative numbers', () => assertEqual(makeAdder(-3)(3), 0));
      `
    },
    {
      id: 'sc-once',
      title: 'Run only once',
      instructions: `<p>Finish <code>once(fn)</code>. It returns a new function that calls <code>fn</code> the <b>first time</b> only. After that, it just returns the result from the first call without running <code>fn</code> again.</p>`,
      starter: `function once(fn) {

}`,
      hint: 'Keep two variables in the closure: let called = false and let result. In the returned function, if (!called) { called = true; result = fn(...args); } return result.',
      solution: `function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
}`,
      tests: `
        test('runs fn the first time', () => assertEqual(once((x) => x * 2)(21), 42));
        test('does not run again', () => {
          let runs = 0;
          const f = once(() => { runs++; return 'done'; });
          f(); f(); f();
          assertEqual(runs, 1);
        });
        test('keeps returning the first result', () => {
          const f = once((x) => x);
          assertEqual([f(1), f(2), f(3)], [1, 1, 1]);
        });
      `
    },
    {
      id: 'sc-bank',
      title: 'Private balance',
      instructions: `<p>Finish <code>createAccount(start)</code>. It returns an object with three methods: <code>deposit(n)</code>, <code>withdraw(n)</code> and <code>balance()</code>. The money must be a <b>private variable</b> (not a property). <code>withdraw</code> must do nothing and return <code>false</code> if there is not enough money; otherwise subtract and return <code>true</code>.</p>`,
      starter: `function createAccount(start) {

}`,
      hint: 'let money = start; then return { deposit(n) { money += n; }, withdraw(n) { ... }, balance() { return money; } };',
      solution: `function createAccount(start) {
  let money = start;
  return {
    deposit(n) {
      money += n;
    },
    withdraw(n) {
      if (n > money) return false;
      money -= n;
      return true;
    },
    balance() {
      return money;
    }
  };
}`,
      tests: `
        test('starts with the given balance', () => assertEqual(createAccount(100).balance(), 100));
        test('deposit', () => { const a = createAccount(10); a.deposit(5); assertEqual(a.balance(), 15); });
        test('withdraw works', () => { const a = createAccount(10); assertEqual(a.withdraw(4), true); assertEqual(a.balance(), 6); });
        test('cannot overdraw', () => { const a = createAccount(10); assertEqual(a.withdraw(50), false); assertEqual(a.balance(), 10); });
        test('the money is private', () => { const a = createAccount(10); assertEqual(Object.keys(a).sort(), ['balance', 'deposit', 'withdraw']); });
        test('accounts are independent', () => { const a = createAccount(1); const b = createAccount(2); a.deposit(10); assertEqual(b.balance(), 2); });
      `
    }
  ],
  mistakes: [
    'Using a variable outside its block or function. <code>let x</code> inside <code>{ }</code> is gone after the closing bracket.',
    'Using <code>var</code> in loops with callbacks, where all callbacks end up sharing one variable.',
    'Thinking a closure copies the value. It keeps a link to the <b>variable</b>, so it sees later changes.'
  ],
  recap: [
    'Scope decides where a name can be used: global, function, or block (<code>let</code>/<code>const</code> in <code>{ }</code>).',
    'JavaScript looks for a name in the current scope, then outward through the scope chain. Inner names can hide outer ones.',
    'A <b>closure</b> is a function that remembers the variables around where it was made. Use it for private state and function factories.'
  ],
  quiz: [
    {
      q: 'What happens if you read a <code>const</code> declared inside an <code>if</code> block, after the block has ended?',
      options: ['You get its value', 'You get undefined', 'A ReferenceError (not defined)', 'It becomes global'],
      answer: 2,
      explain: 'let and const are block-scoped. Outside the block the name does not exist, so reading it throws a ReferenceError. (typeof is the one exception: it gives "undefined".)'
    },
    {
      q: 'What is a closure?',
      options: ['A function that closes the browser', 'A function that remembers variables from where it was created', 'A function with no parameters', 'A way to end a loop'],
      answer: 1,
      explain: 'A closure keeps access to the variables of the scope in which it was defined, even after that scope has finished.'
    },
    {
      q: 'After <code>const a = makeCounter(); const b = makeCounter();</code> do <code>a</code> and <code>b</code> share one count?',
      options: ['Yes, there is one shared count', 'No, each call to makeCounter creates its own count', 'Only if they use var', 'It depends on the order of calls'],
      answer: 1,
      explain: 'Each call to makeCounter creates a new scope with its own count, so every counter is independent.'
    },
    {
      q: 'Which keyword should you use for a loop counter in modern code?',
      options: ['var', 'let', 'global', 'static'],
      answer: 1,
      explain: 'let gives each round its own variable. var shares one variable across all rounds, which breaks closures made inside loops.'
    }
  ],
  project: {
    id: 'scope-closures-project',
    title: 'Project: Memoizer and rate limiter',
    instructions: `<p>Two famous closure tricks used in real apps.</p>
      <ol>
        <li><code>memoize(fn)</code>: returns a function that works like <code>fn</code> but <b>remembers answers</b>. If it is called again with the same single argument, it returns the saved answer instead of calling <code>fn</code> again. Store answers in a <code>Map</code> inside the closure.</li>
        <li><code>limit(fn, max)</code>: returns a function that calls <code>fn</code> at most <code>max</code> times. After that it returns <code>undefined</code> and does not call <code>fn</code>.</li>
        <li><code>createCounterGroup()</code>: returns an object with <code>increment(name)</code> (adds 1 to that name's count and returns the new count) and <code>get(name)</code> (returns the count, or 0 if never incremented). Keep the counts private.</li>
      </ol>`,
    starter: `function memoize(fn) {

}

function limit(fn, max) {

}

function createCounterGroup() {

}`,
    hint: 'memoize: const cache = new Map(); return (arg) => { if (cache.has(arg)) return cache.get(arg); const result = fn(arg); cache.set(arg, result); return result; }',
    solution: `function memoize(fn) {
  const cache = new Map();
  return function (arg) {
    if (cache.has(arg)) return cache.get(arg);
    const result = fn(arg);
    cache.set(arg, result);
    return result;
  };
}

function limit(fn, max) {
  let calls = 0;
  return function (...args) {
    if (calls >= max) return undefined;
    calls++;
    return fn(...args);
  };
}

function createCounterGroup() {
  const counts = new Map();
  return {
    increment(name) {
      const next = (counts.get(name) ?? 0) + 1;
      counts.set(name, next);
      return next;
    },
    get(name) {
      return counts.get(name) ?? 0;
    }
  };
}`,
    tests: `
      test('memoize gives the right answers', () => assertEqual(memoize((n) => n * n)(9), 81));
      test('memoize calls fn only once per argument', () => {
        let calls = 0;
        const slow = memoize((n) => { calls++; return n + 1; });
        slow(1); slow(1); slow(1); slow(2);
        assertEqual(calls, 2);
      });
      test('memoize can remember a result that is falsy', () => {
        let calls = 0;
        const f = memoize(() => { calls++; return 0; });
        f('a'); f('a');
        assertEqual(calls, 1);
      });
      test('limit allows max calls', () => { const f = limit((x) => x, 2); assertEqual([f(1), f(2), f(3)], [1, 2, undefined]); });
      test('limit stops calling fn', () => { let calls = 0; const f = limit(() => calls++, 1); f(); f(); f(); assertEqual(calls, 1); });
      test('counter group counts per name', () => {
        const g = createCounterGroup();
        g.increment('a'); g.increment('a'); g.increment('b');
        assertEqual([g.get('a'), g.get('b'), g.get('zzz')], [2, 1, 0]);
      });
      test('increment returns the new count', () => { const g = createCounterGroup(); assertEqual([g.increment('x'), g.increment('x')], [1, 2]); });
      test('counter groups are independent', () => { const g1 = createCounterGroup(); const g2 = createCounterGroup(); g1.increment('a'); assertEqual(g2.get('a'), 0); });
    `,
    stretch: [
      'Make <code>memoize</code> work with several arguments by using <code>JSON.stringify(args)</code> as the cache key.',
      'Add a <code>reset()</code> method to the counter group.'
    ]
  }
});

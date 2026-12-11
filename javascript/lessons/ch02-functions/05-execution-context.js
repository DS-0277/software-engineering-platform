window.LESSONS.push({
  id: 'execution-context',
  title: 'Execution Contexts & Lexical Scope',
  summary: 'What the engine creates for every function call, how the scope chain is fixed by where code is written (not where it is called), and how that explains closures.',
  sections: [
    {
      heading: 'What happens on every call',
      html: `
        <p>Each time a function is called, the engine creates an <b>execution context</b>: a small record that holds everything that call needs. It has three main parts:</p>
        <ol>
          <li>An <b>environment</b> (a "variable box") with that call's parameters and local variables.</li>
          <li>A link to the <b>outer environment</b>: where to look for names that are not local.</li>
          <li>The value of <b>this</b> for the call.</li>
        </ol>
        <p>The context is pushed on the call stack while the function runs. There is also one <b>global</b> context for the top-level code of your script.</p>`,
      examples: [
        {
          code: `const rate = 2;                  // lives in the global environment

function scale(n) {              // each call gets its own environment
  const result = n * rate;       // n and result are local; rate is found outside
  return result;
}
console.log(scale(3), scale(10));  // two calls, two separate environments`
        }
      ]
    },
    {
      heading: 'Lexical scope: where it is written decides',
      html: `
        <p>Here is the key rule: the outer link of a function's environment points to the place where the function was <b>written</b> in the code, <b>not</b> the place it was called from. This is called <b>lexical</b> (or static) scope, because you can tell what a function can see just by reading the code.</p>
        <p>So the <b>call stack</b> (who called whom) and the <b>scope chain</b> (where to look up names) are two different chains.</p>`,
      examples: [
        {
          code: `const who = "global";

function show() {
  console.log("show sees:", who);   // looks in show's outer scope: the global one
}

function caller() {
  const who = "caller";
  show();                           // called from here, but written at the top level
}

caller();   // prints "global", not "caller"`
        }
      ],
      tip: 'If you are unsure what a name refers to, look at the code around where the function is written, moving outward. Ignore who calls it.'
    },
    {
      heading: 'The scope chain',
      html: `
        <p>Environments are linked outward: a function inside a function inside the global scope gives a chain of three. To find a name, JavaScript checks the current environment, then follows the outer links one at a time until it finds the name or runs out (and throws a ReferenceError).</p>
        <p>An inner name with the same name as an outer one <b>shadows</b> it: the search stops at the first match.</p>`,
      examples: [
        {
          code: `const level = "global";
function outer() {
  const level = "outer";
  function inner() {
    const inside = "only here";
    console.log(level, inside);   // finds level in outer first (shadowing)
  }
  inner();
}
outer();`
        }
      ]
    },
    {
      heading: 'Why closures work',
      html: `
        <p>Normally a call's environment is thrown away when it returns. But if a function created inside it is still reachable, that inner function keeps its outer link, so the environment must stay alive. A function together with the environment it remembers is a <b>closure</b>.</p>
        <p>Each call creates a <b>new</b> environment, so each closure gets its own private copy of the variables.</p>`,
      examples: [
        {
          code: `function makeCounter(start) {
  let count = start;                // lives in this call's environment
  return () => ++count;             // the arrow keeps a link to that environment
}
const a = makeCounter(0);
const b = makeCounter(100);
console.log(a(), a(), a());         // 1 2 3
console.log(b(), b());              // 101 102: a different environment`
        }
      ]
    },
    {
      heading: 'Blocks have environments too',
      html: `
        <p>Every <code>{ ... }</code> block (an <code>if</code>, a loop body, or a bare block) gets its own environment for <code>let</code>, <code>const</code> and <code>class</code>. That is why a <code>let</code> declared in a loop body is new on every turn, and why it vanishes after the block. (<code>var</code> ignores blocks and uses the function's environment.)</p>`,
      examples: [
        {
          code: `const fns = [];
for (let i = 0; i < 3; i++) {
  const label = "item " + i;       // a new environment (and a new label) each turn
  fns.push(() => label);
}
console.log(fns.map((f) => f()));

{
  const secret = 42;
}
console.log(typeof secret);        // "undefined": the block's environment is gone`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'ec-predict',
      title: 'Lexical or dynamic?',
      instructions: `<p>What does this code log? Set <code>answer</code> to the string it prints.</p>
        <pre class="w-code">const name = "top";
function getName() { return name; }
function run() {
  const name = "run";
  return getName();
}
console.log(run());</pre>`,
      starter: `const answer = "";`,
      hint: 'getName was written at the top level, so it looks up name there, no matter who calls it.',
      solution: `const answer = "top";`,
      tests: `test('answer', () => assertEqual(answer, 'top'));`
    },
    {
      id: 'ec-bank',
      title: 'A private balance',
      instructions: `<p>Write <code>makeAccount(start)</code> that returns an object with two methods: <code>deposit(amount)</code> adds to the balance and returns the new balance, and <code>balance()</code> returns it. The balance must be <b>private</b>: there should be no <code>balance</code> number property on the returned object.</p>`,
      starter: `function makeAccount(start) {

}`,
      hint: 'let money = start; return { deposit(amount) { money += amount; return money; }, balance() { return money; } };',
      solution: `function makeAccount(start) {
  let money = start;
  return {
    deposit(amount) { money += amount; return money; },
    balance() { return money; }
  };
}`,
      tests: `
        test('deposits add up', () => { const acc = makeAccount(10); acc.deposit(5); assertEqual(acc.deposit(5), 20); assertEqual(acc.balance(), 20); });
        test('two accounts are separate', () => { const a = makeAccount(0), b = makeAccount(100); a.deposit(1); assertEqual(b.balance(), 100); });
        test('the balance is private', () => { const acc = makeAccount(5); assert(!Object.values(acc).some((v) => typeof v === 'number'), 'Keep the number in a variable, not a property.'); });
      `
    },
    {
      id: 'ec-once',
      title: 'Run only once',
      instructions: `<p>Write <code>once(fn)</code>. It returns a new function that calls <code>fn</code> the first time and remembers the result; later calls return that same result without calling <code>fn</code> again.</p>`,
      starter: `function once(fn) {

}`,
      hint: 'Keep let done = false and let result in once\'s environment. The returned function checks done.',
      solution: `function once(fn) {
  let done = false;
  let result;
  return (...args) => {
    if (!done) {
      result = fn(...args);
      done = true;
    }
    return result;
  };
}`,
      tests: `
        test('calls fn only once', () => { let calls = 0; const f = once(() => ++calls); f(); f(); f(); assertEqual(calls, 1); });
        test('returns the first result every time', () => { const f = once((x) => x * 2); assertEqual(f(5), 10); assertEqual(f(7), 10); });
      `
    }
  ],
  mistakes: [
    'Thinking a function can see the variables of whoever calls it. It sees the variables around where it was written.',
    'Expecting closures made in the same call to have separate copies. Closures from the same call share one environment.',
    'Assuming local variables always disappear after a call. If a closure still uses them, they stay alive.'
  ],
  recap: [
    'Every call creates an execution context: an environment for its variables, an outer link, and a value for this.',
    'Scope is lexical: the outer link is decided by where the function is written.',
    'Name lookup walks the scope chain outward; inner names shadow outer ones.',
    'A closure is a function plus the environment it remembers; each call makes a fresh environment.',
    'Blocks create environments for <code>let</code> and <code>const</code>.'
  ],
  project: {
    id: 'ec-project',
    title: 'Project: A rate limiter',
    instructions: `<p>Write <code>makeLimiter(max)</code>. It returns a function <code>tryAction(label)</code> that:</p>
      <ul>
        <li>allows at most <code>max</code> actions: it returns <code>"ok: " + label</code> for the first <code>max</code> calls,</li>
        <li>returns <code>"blocked: " + label</code> after that,</li>
        <li>and has a <code>.reset()</code> method (a property on the returned function) that sets the count back to zero.</li>
      </ul>
      <p>Two limiters made by two calls must count separately.</p>`,
    starter: `function makeLimiter(max) {

}`,
    hint: 'let used = 0; const tryAction = (label) => { if (used < max) { used++; return "ok: " + label; } return "blocked: " + label; }; tryAction.reset = () => { used = 0; }; return tryAction;',
    solution: `function makeLimiter(max) {
  let used = 0;
  const tryAction = (label) => {
    if (used < max) {
      used++;
      return "ok: " + label;
    }
    return "blocked: " + label;
  };
  tryAction.reset = () => { used = 0; };
  return tryAction;
}`,
    tests: `
      test('allows max actions', () => { const t = makeLimiter(2); assertEqual([t('a'), t('b'), t('c')], ['ok: a', 'ok: b', 'blocked: c']); });
      test('reset starts again', () => { const t = makeLimiter(1); t('a'); t.reset(); assertEqual(t('b'), 'ok: b'); });
      test('limiters are independent', () => { const x = makeLimiter(1), y = makeLimiter(1); x('a'); assertEqual(y('b'), 'ok: b'); });
    `,
    stretch: ['Add a <code>.remaining()</code> method that tells how many actions are left.']
  },
  quiz: [
    { q: 'Where does a function look for a name that is not local?', options: ['In the function that called it', 'In the scope where it was written', 'Only in the global scope', 'In this'], answer: 1, explain: 'JavaScript uses lexical scope.' },
    { q: 'Is the call stack the same chain as the scope chain?', options: ['Yes, always', 'No, the call stack is about who called whom; the scope chain is about where code is written', 'Only in strict mode', 'Only for arrow functions'], answer: 1, explain: 'They are two different chains.' },
    { q: 'What keeps a local variable alive after its function returns?', options: ['Nothing, it always dies', 'A closure that still uses it', 'Declaring it with var', 'Logging it'], answer: 1, explain: 'A reachable closure keeps its environment alive.' },
    { q: 'What is shadowing?', options: ['An inner variable with the same name hiding an outer one', 'A variable that is deleted', 'Copying a variable', 'A hidden property'], answer: 0, explain: 'The lookup stops at the first (innermost) match.' }
  ]
});

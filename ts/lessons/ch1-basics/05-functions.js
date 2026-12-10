window.LESSONS.push({
  id: 'functions',
  title: 'Typing Functions',
  summary: 'Parameter and return types, optional, default and rest parameters, function types, callbacks, and overloads.',
  sections: [
    {
      heading: 'Parameters and return types',
      html: `
        <p>Function parameters are the one place where TypeScript <b>cannot</b> guess the type, so you annotate them. The return type goes after the parameter list. It is usually inferred, but writing it is a good habit for functions other people call: it documents the promise and catches mistakes inside the function.</p>
        <pre>function name(param: Type, other: Type): ReturnType { ... }
const name = (param: Type): ReturnType =&gt; ...;</pre>`,
      examples: [
        {
          code: ts`function area(width: number, height: number): number {
  return width * height;
}

const greet = (name: string): string => "Hello, " + name + "!";

console.log(area(3, 4));
console.log(greet("Lin"));
console.log(area("3", 4));   // error: "3" is not a number`,
          expectError: true
        },
        {
          caption: 'Calling with too few or too many arguments is an error too (JavaScript would just carry on):',
          code: ts`function area(width: number, height: number): number {
  return width * height;
}
console.log(area(3));`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Optional and default parameters',
      html: `
        <p>Add <code>?</code> to make a parameter <b>optional</b>. Inside the function its type then includes <code>undefined</code>, so TypeScript makes you handle the missing case. A <b>default value</b> also makes a parameter optional, and its type is inferred from the default.</p>
        <p>Optional parameters must come after the required ones.</p>`,
      examples: [
        {
          code: ts`function label(name: string, unit?: string): string {
  // unit is string | undefined here
  if (unit === undefined) return name;
  return name + " (" + unit + ")";
}

function repeat(text: string, times = 2): string {   // times: number
  return text.repeat(times);
}

console.log(label("Speed"), label("Speed", "km/h"));
console.log(repeat("ha"), repeat("ha", 4));`,
          expect: 'Speed Speed (km/h)\nhaha hahahaha'
        }
      ]
    },
    {
      heading: 'Rest parameters',
      html: `
        <p>A <b>rest parameter</b> collects any number of arguments into an array, so its type is an array type:</p>`,
      examples: [
        {
          code: ts`function joinAll(separator: string, ...parts: string[]): string {
  return parts.join(separator);
}

console.log(joinAll("-", "a", "b", "c"));
console.log(joinAll(" + "));

const nums = [5, 1, 9];
console.log(Math.max(...nums));   // spreading an array into a call`,
          expect: 'a-b-c\n\n9'
        }
      ]
    },
    {
      heading: 'Function types',
      html: `
        <p>Functions are values, so they have types too. A <b>function type</b> looks like an arrow function without a body:</p>
        <pre>(a: number, b: number) =&gt; number</pre>
        <p>"A function that takes two numbers and returns a number". The parameter names are only labels: any function with matching types fits. Give function types a name with <code>type</code> so you can reuse them.</p>`,
      examples: [
        {
          code: ts`type MathOp = (a: number, b: number) => number;

const add: MathOp = (a, b) => a + b;        // a and b are numbers: no annotations needed
const multiply: MathOp = (x, y) => x * y;   // other names are fine

function apply(op: MathOp, a: number, b: number): number {
  return op(a, b);
}

console.log(apply(add, 2, 3), apply(multiply, 2, 3));`,
          expect: '5 6'
        }
      ]
    },
    {
      heading: 'Callbacks are typed by context',
      html: `
        <p>Notice above that <code>(a, b) =&gt; a + b</code> needed no annotations. When a function is written in a place where TypeScript already knows the expected function type, it gives the parameters their types automatically. This is called <b>contextual typing</b>, and it is why <code>words.map((w) =&gt; w.length)</code> knows <code>w</code> is a string.</p>
        <p>A callback type with a <code>void</code> return means "I will ignore what you return". You may pass a function that returns something; it is simply not used.</p>`,
      examples: [
        {
          code: ts`function forEachTwice(items: string[], visit: (item: string, index: number) => void) {
  items.forEach((item, i) => { visit(item, i); visit(item, i); });
}

const seen: string[] = [];
forEachTwice(["a", "b"], (item) => seen.push(item));  // push returns a number: that is fine for void
console.log(seen);`,
          expect: "[ 'a', 'a', 'b', 'b' ]"
        }
      ]
    },
    {
      heading: 'Functions that return functions',
      html: `
        <p>A function can build and return another function. The return type is a function type. This pattern (a <b>closure</b> remembering <code>factor</code>) is everywhere in JavaScript, and TypeScript types it fully.</p>`,
      examples: [
        {
          code: ts`function multiplier(factor: number): (n: number) => number {
  return (n) => n * factor;
}

const double = multiplier(2);
const triple = multiplier(3);
console.log(double(10), triple(10));`,
          expect: '20 30'
        }
      ]
    },
    {
      heading: 'Overloads: one function, several signatures',
      html: `
        <p>Sometimes the return type depends on what you pass in. <b>Overloads</b> let you list several <b>signatures</b> (without bodies) above one implementation. Callers only see the signatures; the implementation must handle all of them.</p>
        <p>Use overloads sparingly: often a union parameter or a generic (Chapter 4) is simpler.</p>`,
      examples: [
        {
          code: ts`function double(value: number): number;
function double(value: string): string;
function double(value: number | string): number | string {
  return typeof value === "number" ? value * 2 : value + value;
}

const a = double(21);     // number
const b = double("ab");   // string
console.log(a.toFixed(1), b.toUpperCase());`,
          expect: '42.0 ABAB'
        }
      ]
    },
    {
      heading: 'Typing this',
      html: `
        <p>In a regular <code>function</code>, the value of <code>this</code> depends on how it is called. You can declare what <code>this</code> must be with a fake first parameter called <code>this</code>; it is erased in the JavaScript. Arrow functions do not have their own <code>this</code>, which is one reason they are popular for callbacks.</p>`,
      examples: [
        {
          code: ts`interface Counter { count: number }

function increment(this: Counter, by: number): number {
  this.count += by;
  return this.count;
}

const counter: Counter = { count: 0 };
console.log(increment.call(counter, 5));
console.log(increment.call(counter, 2));`,
          expect: '5\n7'
        }
      ]
    }
  ],
  mistakes: [
    'Leaving parameters without types. In strict mode that is an error ("implicitly has an any type").',
    'Putting an optional parameter before a required one: <code>(a?: number, b: number)</code> is not allowed.',
    'Using an optional parameter without checking for <code>undefined</code>.',
    'Writing overloads when a union type would do. Overloads are for when the <b>return</b> type depends on the arguments.'
  ],
  recap: [
    'Annotate parameters; return types are inferred but worth writing for public functions.',
    '<code>p?: T</code> is optional (its type includes <code>undefined</code>); <code>p = value</code> sets a default.',
    '<code>...rest: T[]</code> collects extra arguments into an array.',
    'Function types: <code>(a: number) =&gt; string</code>. Name them with <code>type</code>.',
    'Callbacks get their parameter types from context. A <code>void</code> callback\'s return value is ignored.',
    'Overloads give one function several signatures.'
  ],
  exercises: [
    {
      id: 'fn-bmi',
      title: 'A typed function',
      instructions: `<p>Write <code>bmi(weightKg: number, heightM: number): number</code> that returns weight divided by height squared, <b>rounded to one decimal place</b> (<code>Math.round(x * 10) / 10</code>).</p>`,
      starter: ts`function bmi(weightKg, heightM) {
}`,
      hint: 'return Math.round((weightKg / (heightM * heightM)) * 10) / 10;',
      solution: ts`function bmi(weightKg: number, heightM: number): number {
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}`,
      tests: ts`
// @check: bmi takes two numbers and returns a number
typeIs<Equal<typeof bmi, (weightKg: number, heightM: number) => number>>();
// @end
test('70 kg, 1.75 m', () => assertEqual(bmi(70, 1.75), 22.9));
test('90 kg, 1.8 m', () => assertEqual(bmi(90, 1.8), 27.8));
`
    },
    {
      id: 'fn-greet',
      title: 'Optional and default',
      instructions: `<p>Write <code>greet(name: string, greeting = "Hello", punctuation?: string): string</code>:</p>
        <ul><li><code>greet("Ana")</code> → <code>"Hello, Ana"</code></li><li><code>greet("Ana", "Hi")</code> → <code>"Hi, Ana"</code></li><li><code>greet("Ana", "Hi", "!")</code> → <code>"Hi, Ana!"</code></li></ul>`,
      starter: ts`function greet(name: string, greeting: string, punctuation: string): string {
  return greeting + ", " + name + punctuation;
}`,
      hint: 'Give greeting a default ("Hello") and make punctuation optional with ?. Then use punctuation ?? "".',
      solution: ts`function greet(name: string, greeting = "Hello", punctuation?: string): string {
  return greeting + ", " + name + (punctuation ?? "");
}`,
      tests: ts`
// @check: greeting and punctuation are optional
greet("A");
greet("A", "B");
// @end
test('one argument', () => assertEqual(greet("Ana"), "Hello, Ana"));
test('two arguments', () => assertEqual(greet("Ana", "Hi"), "Hi, Ana"));
test('three arguments', () => assertEqual(greet("Ana", "Hi", "!"), "Hi, Ana!"));
`
    },
    {
      id: 'fn-compose',
      title: 'Build a function',
      instructions: `<p>Create a type <code>Transform = (text: string) =&gt; string</code>. Then write <code>pipeline(...steps: Transform[]): Transform</code> that returns a function running every step in order.</p>
        <p><code>pipeline(trim, upper)("  hi ")</code> → <code>"HI"</code>.</p>`,
      starter: ts`type Transform = unknown;

function pipeline(...steps) {
  return (text) => text;
}`,
      hint: 'return (text) => steps.reduce((acc, step) => step(acc), text);',
      solution: ts`type Transform = (text: string) => string;

function pipeline(...steps: Transform[]): Transform {
  return (text) => steps.reduce((acc, step) => step(acc), text);
}`,
      tests: ts`
// @check: Transform is (text: string) => string
typeIs<Equal<Transform, (text: string) => string>>();
// @check: pipeline returns a Transform
typeIs<Equal<ReturnType<typeof pipeline>, Transform>>();
// @end
const trim: Transform = (s) => s.trim();
const upper: Transform = (s) => s.toUpperCase();
const exclaim: Transform = (s) => s + "!";
test('runs steps in order', () => assertEqual(pipeline(trim, upper, exclaim)("  hi "), "HI!"));
test('no steps returns the text', () => assertEqual(pipeline()("same"), "same"));
`
    },
    {
      id: 'fn-overload',
      title: 'Overloads',
      instructions: `<p>Write <code>parse</code> with two overloads:</p>
        <ul><li><code>parse(value: string): number</code>: turns <code>"42"</code> into 42</li><li><code>parse(value: string[]): number[]</code>: turns every item into a number</li></ul>
        <p>So <code>parse("7")</code> has the type <code>number</code> and <code>parse(["1", "2"])</code> has the type <code>number[]</code>.</p>`,
      starter: ts`function parse(value: string | string[]): number | number[] {
  return typeof value === "string" ? Number(value) : value.map(Number);
}`,
      hint: 'Add two lines above the implementation: function parse(value: string): number; and function parse(value: string[]): number[];',
      solution: ts`function parse(value: string): number;
function parse(value: string[]): number[];
function parse(value: string | string[]): number | number[] {
  return typeof value === "string" ? Number(value) : value.map(Number);
}`,
      tests: ts`
// @check: parse("7") is a number
const one = parse("7");
typeIs<Equal<typeof one, number>>();
// @check: parse(["1", "2"]) is number[]
const many = parse(["1", "2"]);
typeIs<Equal<typeof many, number[]>>();
// @end
test('values', () => { assertEqual(parse("7"), 7); assertEqual(parse(["1", "2"]), [1, 2]); });
`
    }
  ],
  quiz: [
    {
      q: 'Where does TypeScript most need you to write types in a function?',
      options: ['The return type', 'The parameters', 'Local variables', 'Nowhere'],
      answer: 1,
      explain: 'Parameters cannot be inferred from inside the function, so you annotate them (unless the function is a contextually typed callback).'
    },
    {
      q: 'Inside <code>function f(x?: number)</code>, what is the type of <code>x</code>?',
      options: ['<code>number</code>', '<code>number | undefined</code>', '<code>number | null</code>', '<code>any</code>'],
      answer: 1,
      explain: 'An optional parameter may be missing, so its type includes undefined.'
    },
    {
      q: 'Which is a function type?',
      options: ['<code>function(number): string</code>', '<code>(n: number) =&gt; string</code>', '<code>number -&gt; string</code>', '<code>Function&lt;number, string&gt;</code>'],
      answer: 1,
      explain: 'Function types use arrow syntax with parameter names: (n: number) => string.'
    },
    {
      q: 'Why does <code>nums.map(n =&gt; n * 2)</code> not need a type on <code>n</code>?',
      options: ['n is any', 'Contextual typing: map tells TypeScript what n is', 'Arrow functions never need types', 'It is a mistake'],
      answer: 1,
      explain: 'The callback is written where TypeScript already knows its type, so its parameters get typed automatically.'
    },
    {
      q: 'What type does a rest parameter <code>...ids</code> of numbers have?',
      options: ['<code>number</code>', '<code>number[]</code>', '<code>...number</code>', '<code>[number]</code>'],
      answer: 1,
      explain: 'A rest parameter collects arguments into an array: number[].'
    },
    {
      q: 'When are overloads most useful?',
      options: ['Always', 'When the return type depends on the type of the arguments', 'To make a function faster', 'To allow any number of arguments'],
      answer: 1,
      explain: 'Overloads connect particular argument types to particular return types.'
    }
  ],
  project: {
    id: 'fn-calculator',
    title: 'Project: A typed calculator',
    instructions: `<p>Build a small calculator from typed functions.</p>
      <ol>
        <li>Create <code>type Operation = (a: number, b: number) =&gt; number</code>.</li>
        <li>Create four operations of that type: <code>add</code>, <code>subtract</code>, <code>multiply</code>, <code>divide</code>. <code>divide</code> throws an <code>Error("Cannot divide by zero")</code> when <code>b</code> is 0.</li>
        <li>Write <code>calculate(a: number, symbol: string, b: number): number</code> that picks the operation for <code>"+"</code>, <code>"-"</code>, <code>"*"</code> or <code>"/"</code>, and throws <code>Error("Unknown operator: %")</code> (with the actual symbol) otherwise.</li>
        <li>Write <code>calculateAll(...expressions: [number, string, number][]): number[]</code> that calculates every expression.</li>
        <li>Print <code>calculateAll([6, "*", 7], [10, "/", 4], [1, "-", 3])</code>.</li>
      </ol>`,
    starter: ts`type Operation = (a: number, b: number) => number;
`,
    hint: 'Inside calculate, a switch (symbol) with one case per operator is clear. calculateAll is expressions.map(([a, s, b]) => calculate(a, s, b)).',
    solution: ts`type Operation = (a: number, b: number) => number;

const add: Operation = (a, b) => a + b;
const subtract: Operation = (a, b) => a - b;
const multiply: Operation = (a, b) => a * b;
const divide: Operation = (a, b) => {
  if (b === 0) throw new Error("Cannot divide by zero");
  return a / b;
};

function calculate(a: number, symbol: string, b: number): number {
  let op: Operation;
  switch (symbol) {
    case "+": op = add; break;
    case "-": op = subtract; break;
    case "*": op = multiply; break;
    case "/": op = divide; break;
    default: throw new Error("Unknown operator: " + symbol);
  }
  return op(a, b);
}

function calculateAll(...expressions: [number, string, number][]): number[] {
  return expressions.map(([a, s, b]) => calculate(a, s, b));
}

console.log(calculateAll([6, "*", 7], [10, "/", 4], [1, "-", 3]));`,
    tests: ts`
// @check: the four operations are Operations
const ops: Operation[] = [add, subtract, multiply, divide];
// @check: calculateAll takes tuples and returns number[]
typeIs<Equal<typeof calculateAll, (...expressions: [number, string, number][]) => number[]>>();
// @end
test('operations', () => { assertEqual(add(2, 3), 5); assertEqual(subtract(2, 3), -1); assertEqual(multiply(2, 3), 6); assertEqual(divide(3, 2), 1.5); });
test('divide by zero throws', () => assertThrows(() => divide(1, 0), "Cannot divide by zero"));
test('calculate', () => { assertEqual(calculate(2, "+", 2), 4); assertEqual(calculate(9, "/", 3), 3); });
test('unknown operator', () => assertThrows(() => calculate(1, "%", 2), "Unknown operator: %"));
test('prints the results', () => assertEqual(output(), ["[ 42, 2.5, -2 ]"]));
`,
    stretch: [
      'Add <code>"**"</code> for powers.',
      'Store the operations in an object <code>{ "+": add, ... }</code> instead of a switch. What type does that object need? (Hint: <code>Record&lt;string, Operation&gt;</code>, Chapter 4.)'
    ]
  }
});

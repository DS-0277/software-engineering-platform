window.LESSONS.push({
  id: 'special-types',
  title: 'any, unknown, void and never',
  summary: 'The four special types: the escape hatch (any), the safe "could be anything" (unknown), "returns nothing" (void) and "can never happen" (never), and where they sit in the family of types.',
  sections: [
    {
      heading: 'any: switching the checker off',
      html: `
        <p><code>any</code> means "TypeScript, do not check this". A value of type <code>any</code> can be used in any way at all: call it, read any property, assign it anywhere. The checker simply stops helping.</p>
        <p>It exists so you can move old JavaScript to TypeScript bit by bit, but it is dangerous: <code>any</code> <b>spreads</b>. Anything you compute from an <code>any</code> is also <code>any</code>, and the bugs slip through to run time, exactly what TypeScript is meant to prevent.</p>`,
      examples: [
        {
          caption: 'TypeScript accepts all of this. Run it to see the crash it did not warn you about:',
          code: ts`let data: any = "hello";
console.log(data.toUpperCase());   // fine at run time
data = 42;
console.log(data.toUpperCase());   // TypeScript said nothing... crash!`,
          expectError: true
        }
      ],
      tip: 'In strict mode TypeScript never silently gives a parameter the type <code>any</code>: <code>function f(x) {}</code> is an error ("implicitly has an any type"). That setting is called <code>noImplicitAny</code>.'
    },
    {
      heading: 'unknown: the safe "could be anything"',
      html: `
        <p><code>unknown</code> also accepts any value, but you are <b>not allowed to use it</b> until you have checked what it is. It is perfect for data from outside: JSON from a server, user input, a caught error.</p>
        <p>Checking what a value is, and letting TypeScript narrow the type inside that check, is called <b>narrowing</b>. The simplest way is JavaScript's <code>typeof</code> operator:</p>`,
      examples: [
        {
          code: ts`function describe(value: unknown): string {
  if (typeof value === "string") {
    return "a string of length " + value.length;   // value: string here
  }
  if (typeof value === "number") {
    return "the number " + value.toFixed(1);      // value: number here
  }
  return "something else";
}

console.log(describe("hi"));
console.log(describe(3));
console.log(describe(true));`,
          expect: 'a string of length 2\nthe number 3.0\nsomething else'
        },
        {
          caption: 'Using an unknown value without checking it first is an error:',
          code: ts`const input: unknown = "hello";
console.log(input.toUpperCase());`,
          expectError: true
        }
      ],
      tip: 'Prefer <code>unknown</code> over <code>any</code> whenever you do not know a type. It keeps all the safety: you just have to prove what the value is before you use it.'
    },
    {
      heading: 'void: functions that return nothing',
      html: `
        <p>A function that does something but gives nothing back has the return type <code>void</code>. Most of the time TypeScript infers it. You write it out when you want to make the promise clear (or for callbacks, in lesson 5).</p>`,
      examples: [
        {
          code: ts`function logLine(text: string): void {
  console.log("> " + text);
}

logLine("Saving...");
logLine("Done");`,
          expect: '> Saving...\n> Done'
        },
        {
          caption: 'Returning a value from a void function is an error:',
          code: ts`function beep(): void {
  return "beep";
}`,
          expectError: true
        }
      ]
    },
    {
      heading: 'never: the impossible',
      html: `
        <p><code>never</code> is the type with <b>no values at all</b>. It shows up in two places:</p>
        <ul>
          <li>A function that <b>never returns</b> normally: it always throws, or loops forever. Its return type is <code>never</code>.</li>
          <li>Code that <b>cannot be reached</b>: after you have checked every possibility, what is left has the type <code>never</code>. This becomes a superpower in Chapter 2 (exhaustive checks).</li>
        </ul>`,
      examples: [
        {
          code: ts`function fail(message: string): never {
  throw new Error(message);
}

function checkAge(age: number): number {
  if (age < 0) fail("Age cannot be negative");
  return age;
}

console.log(checkAge(30));
try {
  checkAge(-1);
} catch (e) {
  console.log("Caught:", (e as Error).message);
}`,
          expect: '30\nCaught: Age cannot be negative'
        },
        {
          caption: 'After every case is handled, the leftover type is never:',
          code: ts`function kind(x: string | number) {
  if (typeof x === "string") return "text";
  if (typeof x === "number") return "number";
  const impossible: never = x;   // x is never here: nothing is left
  return impossible;
}
console.log(kind("a"), kind(1));`,
          expect: 'text number'
        }
      ]
    },
    {
      heading: 'The family of types: top and bottom',
      html: `
        <p>Think of a type as a <b>set of values</b>. <code>boolean</code> is the set {<code>true</code>, <code>false</code>}. The literal type <code>"hi"</code> is a set with one value, and it sits <b>inside</b> the bigger set <code>string</code>.</p>
        <ul>
          <li><code>unknown</code> is the <b>top type</b>: the set of every value. Anything can be assigned to it.</li>
          <li><code>never</code> is the <b>bottom type</b>: the empty set. It can be assigned to anything (there is nothing in it to go wrong), and nothing can be assigned to it.</li>
          <li><code>any</code> is not part of the family: it switches the rules off, acting as both top and bottom at once.</li>
        </ul>
        <p>"Can I assign A to B?" is the same question as "is set A inside set B?". Explore the 3D picture below; this idea explains almost every type error you will ever see.</p>`
    },
    {
      heading: 'Type assertions with as',
      html: `
        <p>Sometimes you know more than TypeScript. A <b>type assertion</b>, <code>value as Type</code>, tells the checker "trust me, treat this as Type". It changes nothing at run time, and if you are wrong, the program breaks exactly like with <code>any</code>.</p>
        <p>TypeScript only lets you assert to a type that overlaps (for example <code>unknown</code> to <code>string</code>, or a wide type to a narrower one). Use assertions rarely; a real check with <code>typeof</code> is almost always better.</p>`,
      examples: [
        {
          code: ts`const raw: unknown = "typescript";
const word = raw as string;       // we promise it is a string
console.log(word.toUpperCase());`,
          expect: 'TYPESCRIPT'
        },
        {
          caption: 'An assertion between types that cannot overlap is refused:',
          code: ts`const n = 42;
const s = n as string;`,
          expectError: true
        }
      ]
    }
  ],
  mistakes: [
    'Reaching for <code>any</code> to make an error go away. The error was probably a real bug; use <code>unknown</code> and check the value instead.',
    'Thinking <code>as</code> converts a value. <code>"5" as unknown as number</code> is still the string "5" at run time.',
    'Confusing <code>void</code> (returns nothing useful) with <code>never</code> (never returns at all).',
    'Forgetting that a value of type <code>unknown</code> must be narrowed before you can call methods on it.'
  ],
  recap: [
    '<code>any</code> switches checking off and spreads. Avoid it.',
    '<code>unknown</code> accepts everything but must be narrowed (for example with <code>typeof</code>) before use.',
    '<code>void</code> is the return type of functions that return nothing.',
    '<code>never</code> has no values: functions that always throw, and code that cannot be reached.',
    'Types are sets of values. <code>unknown</code> is the top (everything), <code>never</code> the bottom (nothing).',
    '<code>as</code> asserts a type without checking anything at run time. Use it sparingly.'
  ],
  exercises: [
    {
      id: 'st-describe',
      title: 'From any to unknown',
      instructions: `<p><code>shout</code> takes <code>any</code>, so it crashes on numbers without warning. Change the parameter to <code>unknown</code> and use <code>typeof</code> so that:</p>
        <ul><li>strings are returned in capitals with <code>"!"</code> added: <code>"hi"</code> → <code>"HI!"</code></li><li>numbers are returned as text with <code>"!"</code>: <code>7</code> → <code>"7!"</code></li><li>anything else returns <code>"?"</code></li></ul>`,
      starter: ts`function shout(value: any): string {
  return value.toUpperCase() + "!";
}

console.log(shout("hi"));`,
      hint: 'if (typeof value === "string") return value.toUpperCase() + "!"; then the same for "number" with String(value).',
      solution: ts`function shout(value: unknown): string {
  if (typeof value === "string") return value.toUpperCase() + "!";
  if (typeof value === "number") return String(value) + "!";
  return "?";
}

console.log(shout("hi"));`,
      tests: ts`
// @check: shout takes unknown and returns a string
typeIs<Equal<typeof shout, (value: unknown) => string>>();
// @end
test('strings', () => assertEqual(shout("hey"), "HEY!"));
test('numbers', () => assertEqual(shout(7), "7!"));
test('anything else', () => { assertEqual(shout(null), "?"); assertEqual(shout([1]), "?"); });
test('no any left', () => assert(!/\bany\b/.test(source), 'Replace any with unknown.'));
`
    },
    {
      id: 'st-never',
      title: 'A function that never returns',
      instructions: `<p>Write a function <code>assertPositive(n: number): void</code> that calls a helper <code>fail(message: string): never</code> when <code>n</code> is not greater than 0. Write both functions. <code>fail</code> throws an <code>Error</code> with the message <code>"Not positive: "</code> followed by the number.</p>`,
      starter: ts`function fail(message: string) {
  // throw an Error with this message
}

function assertPositive(n: number): void {
  // call fail(...) when n <= 0
}`,
      hint: 'function fail(message: string): never { throw new Error(message); } and in assertPositive: if (n <= 0) fail("Not positive: " + n);',
      solution: ts`function fail(message: string): never {
  throw new Error(message);
}

function assertPositive(n: number): void {
  if (n <= 0) fail("Not positive: " + n);
}`,
      tests: ts`
// @check: fail returns never
typeIs<Equal<ReturnType<typeof fail>, never>>();
// @end
test('positive numbers pass', () => assertPositive(5));
test('0 fails', () => assertThrows(() => assertPositive(0), "Not positive: 0"));
test('negatives fail', () => assertThrows(() => assertPositive(-3), "Not positive: -3"));
`
    },
    {
      id: 'st-safe-length',
      title: 'Measure anything',
      instructions: `<p>Write <code>measure(value: unknown): number</code>:</p>
        <ul><li>a string: its length</li><li>a number: the number itself</li><li>a boolean: 1 for <code>true</code>, 0 for <code>false</code></li><li>an array (check with <code>Array.isArray(value)</code>): its length</li><li>anything else: <code>-1</code></li></ul>`,
      starter: ts`function measure(value: unknown): number {
  return value.length;
}`,
      hint: 'One if per case. Array.isArray(value) narrows value to an array, so value.length is allowed after it.',
      solution: ts`function measure(value: unknown): number {
  if (typeof value === "string") return value.length;
  if (typeof value === "number") return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (Array.isArray(value)) return value.length;
  return -1;
}`,
      tests: ts`
test('string', () => assertEqual(measure("abc"), 3));
test('number', () => assertEqual(measure(42), 42));
test('booleans', () => { assertEqual(measure(true), 1); assertEqual(measure(false), 0); });
test('array', () => assertEqual(measure([1, 2, 3, 4]), 4));
test('others', () => { assertEqual(measure(null), -1); assertEqual(measure({}), -1); });
`
    }
  ],
  quiz: [
    {
      q: 'What is the main danger of <code>any</code>?',
      options: ['It is slow', 'It switches off type checking, and the result of using it is any too', 'It cannot hold strings', 'It only works in old browsers'],
      answer: 1,
      explain: 'any turns checking off and spreads to everything computed from it, hiding real bugs.'
    },
    {
      q: 'With <code>let x: unknown = "hi"</code>, is <code>x.length</code> allowed?',
      options: ['Yes', 'No: you must narrow x first, for example with typeof', 'Only with any', 'Only in strict mode'],
      answer: 1,
      explain: 'unknown can hold anything, so TypeScript makes you check before using it.'
    },
    {
      q: 'What is the return type of a function that always throws?',
      options: ['<code>void</code>', '<code>undefined</code>', '<code>never</code>', '<code>unknown</code>'],
      answer: 2,
      explain: 'It never returns normally, so its return type is never.'
    },
    {
      q: 'Which type is the "top type" that every value belongs to?',
      options: ['<code>never</code>', '<code>object</code>', '<code>unknown</code>', '<code>void</code>'],
      answer: 2,
      explain: 'unknown is the set of all values. never is the empty set at the bottom.'
    },
    {
      q: 'What does <code>value as string</code> do at run time?',
      options: ['Converts value to a string', 'Checks that value is a string and throws if not', 'Nothing: it only changes what the checker believes', 'Calls toString()'],
      answer: 2,
      explain: 'Type assertions are erased with the other types; they never change or check the value.'
    },
    {
      q: 'Why is <code>const x: never = 5</code> an error?',
      options: ['never only holds null', 'never has no values, so nothing can be assigned to it', 'You must use let', 'It is not an error'],
      answer: 1,
      explain: 'never is the empty set: there is no value that fits.'
    }
  ],
  project: {
    id: 'st-config',
    title: 'Project: Read a settings value safely',
    instructions: `<p>Settings often arrive as <code>unknown</code> (from JSON, a file or the network). Write three safe readers that never crash:</p>
      <ol>
        <li><code>readNumber(value: unknown, fallback: number): number</code>: returns <code>value</code> if it is a number that is not <code>NaN</code> (use <code>Number.isNaN</code>), a number made from a string if the string holds a valid number (<code>"42"</code> → 42), otherwise <code>fallback</code>.</li>
        <li><code>readBoolean(value: unknown): boolean</code>: <code>true</code> for <code>true</code>, <code>"true"</code>, <code>"yes"</code> and <code>1</code>; <code>false</code> for everything else.</li>
        <li><code>readText(value: unknown): string</code>: strings are returned trimmed (<code>.trim()</code>); numbers and booleans become text with <code>String()</code>; anything else gives <code>""</code>.</li>
      </ol>
      <p>Do not use <code>any</code> or <code>as</code> anywhere.</p>`,
    starter: ts`function readNumber(value: unknown, fallback: number): number {
  return fallback;
}

function readBoolean(value: unknown): boolean {
  return false;
}

function readText(value: unknown): string {
  return "";
}

const settings: unknown[] = ["8080", "yes", "  dark  "];
console.log(readNumber(settings[0], 3000), readBoolean(settings[1]), readText(settings[2]));`,
    hint: 'For strings in readNumber: const n = Number(value); if the string is not empty and !Number.isNaN(n), return n.',
    solution: ts`function readNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && !Number.isNaN(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    if (!Number.isNaN(n)) return n;
  }
  return fallback;
}

function readBoolean(value: unknown): boolean {
  return value === true || value === "true" || value === "yes" || value === 1;
}

function readText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

const settings: unknown[] = ["8080", "yes", "  dark  "];
console.log(readNumber(settings[0], 3000), readBoolean(settings[1]), readText(settings[2]));`,
    tests: ts`
test('readNumber: numbers', () => { assertEqual(readNumber(12, 0), 12); assertEqual(readNumber(NaN, 5), 5); });
test('readNumber: strings', () => { assertEqual(readNumber("42", 0), 42); assertEqual(readNumber("abc", 7), 7); assertEqual(readNumber("", 9), 9); });
test('readNumber: other values', () => { assertEqual(readNumber(null, 1), 1); assertEqual(readNumber({}, 2), 2); });
test('readBoolean', () => {
  assertEqual([true, "true", "yes", 1].map(readBoolean), [true, true, true, true]);
  assertEqual([false, "no", 0, null, "TRUE?"].map(readBoolean), [false, false, false, false, false]);
});
test('readText', () => {
  assertEqual(readText("  hi "), "hi");
  assertEqual(readText(5), "5");
  assertEqual(readText(false), "false");
  assertEqual(readText(undefined), "");
  assertEqual(readText([1]), "");
});
test('prints 8080 true dark', () => assertEqual(output(), ["8080 true dark"]));
test('no any or as', () => assert(!/\bany\b|\bas\s+\w/.test(source), 'Use typeof checks instead of any or as.'));
`,
    stretch: [
      'Add <code>readList(value: unknown): string[]</code> that accepts an array of strings or a comma-separated string.',
      'Give <code>readNumber</code> a third parameter: a minimum value.'
    ]
  }
});

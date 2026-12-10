window.LESSONS.push({
  id: 'unions',
  title: 'Union and Literal Types',
  summary: 'Say "this OR that" with union types, build exact sets of allowed values from literal types, and learn what you can do with a union before narrowing it.',
  sections: [
    {
      heading: 'A union means "one of these"',
      html: `
        <p>A <b>union type</b> joins types with a bar <code>|</code>. <code>string | number</code> means "a string <b>or</b> a number". You have already met <code>string | null</code> and <code>T | undefined</code>.</p>
        <p>In the set picture from Chapter 1, a union is the two sets put together: every value that is in <i>either</i> set.</p>`,
      examples: [
        {
          code: ts`type Id = string | number;

function show(id: Id): string {
  return "#" + id;          // + works with both strings and numbers
}

console.log(show(42), show("A-7"));
show(true);                 // error: boolean is not in the union`,
          expectError: true
        }
      ]
    },
    {
      heading: 'You can only use what all members share',
      html: `
        <p>With a union, TypeScript only lets you do things that are safe for <b>every</b> member. A <code>string | number</code> might be a number, so you cannot call <code>.toUpperCase()</code> on it; it might be a string, so you cannot call <code>.toFixed()</code>. Both have <code>.toString()</code>, so that is allowed.</p>
        <p>To use the special abilities of one member you first <b>narrow</b> the union, for example with <code>typeof</code>. That is the topic of the next lesson.</p>`,
      examples: [
        {
          code: ts`function format(value: string | number): string {
  if (typeof value === "number") {
    return value.toFixed(2);        // value: number
  }
  return value.toUpperCase();       // value: string
}
console.log(format(3.14159), format("pi"));`,
          expect: '3.14 PI'
        },
        {
          caption: 'Without narrowing, a method only one member has is an error:',
          code: ts`function shout(value: string | number) {
  return value.toUpperCase();
}`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Literal unions: an exact list of allowed values',
      html: `
        <p>Combine literal types with <code>|</code> and you get a precise list of allowed values:</p>
        <pre>type Direction = "up" | "down" | "left" | "right";
type Dice = 1 | 2 | 3 | 4 | 5 | 6;</pre>
        <p>This is one of the most useful things in TypeScript. It replaces "magic strings" that could be misspelled, and your editor autocompletes the allowed values.</p>`,
      examples: [
        {
          code: ts`type Direction = "up" | "down" | "left" | "right";

function move(x: number, y: number, dir: Direction): [number, number] {
  if (dir === "up") return [x, y - 1];
  if (dir === "down") return [x, y + 1];
  if (dir === "left") return [x - 1, y];
  return [x + 1, y];       // only "right" is left
}

console.log(move(0, 0, "left"));
move(0, 0, "forward");     // error: not a Direction`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Literal widening and as const',
      html: `
        <p>Remember that <code>let</code> widens literal types: <code>let d = "up"</code> is a <code>string</code>, so it can no longer be passed where a <code>Direction</code> is needed. The same happens to object properties, because properties can be changed.</p>
        <p>Fixes: annotate (<code>let d: Direction = "up"</code>), or add <code>as const</code>, which says "keep the exact literal types, and make it readonly".</p>`,
      examples: [
        {
          code: ts`type Direction = "up" | "down" | "left" | "right";
function go(dir: Direction) { console.log("going", dir); }

const settings = { start: "up" };              // start: string (could change!)
const fixed = { start: "up" } as const;        // start: "up" (readonly)
let annotated: Direction = "down";

go(fixed.start);
go(annotated);
go(settings.start);                            // error: string is not a Direction`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Optional values are unions with undefined',
      html: `
        <p><code>T | undefined</code> and <code>T | null</code> are the most common unions of all. The JavaScript operators made for them work well with TypeScript:</p>
        <ul>
          <li><code>a ?? b</code> (nullish coalescing): <code>a</code>, unless it is <code>null</code> or <code>undefined</code>, then <code>b</code>. The result type drops <code>null</code>/<code>undefined</code>.</li>
          <li><code>a?.b</code> (optional chaining): <code>undefined</code> if <code>a</code> is null or undefined, otherwise <code>a.b</code>.</li>
          <li><code>a!</code> (non-null assertion): "trust me, it is not null". Like <code>as</code>, it checks nothing; avoid it when a real check is easy.</li>
        </ul>`,
      examples: [
        {
          code: ts`type User = { name: string; address?: { city?: string } };

function cityOf(user: User | undefined): string {
  return user?.address?.city ?? "unknown";
}

console.log(cityOf({ name: "Ann", address: { city: "Lima" } }));
console.log(cityOf({ name: "Bo" }));
console.log(cityOf(undefined));`,
          expect: 'Lima\nunknown\nunknown'
        }
      ],
      tip: 'Prefer <code>??</code> over <code>||</code> for defaults: <code>0 || 10</code> is 10 (0 is falsy), but <code>0 ?? 10</code> is 0.'
    },
    {
      heading: 'Unions of object types',
      html: `
        <p>Unions work with objects too: <code>Cat | Dog</code> is "a cat or a dog". You can read a property only if <b>every</b> member has it. Properties that only some members have need narrowing first, for example with the <code>in</code> operator. The best way to model these, with a shared "tag" property, is the lesson after next.</p>`,
      examples: [
        {
          code: ts`type Cat = { name: string; meows: boolean };
type Dog = { name: string; barks: boolean };

function describe(pet: Cat | Dog): string {
  const start = pet.name + " ";         // both have name: fine
  if ("meows" in pet) return start + "is a cat";
  return start + "is a dog";
}

console.log(describe({ name: "Tom", meows: true }));
console.log(describe({ name: "Rex", barks: true }));`,
          expect: 'Tom is a cat\nRex is a dog'
        }
      ]
    }
  ],
  mistakes: [
    'Calling a method that only some union members have. Narrow first.',
    'Using <code>let</code> or a plain object for a value that must stay a literal type. Annotate it or use <code>as const</code>.',
    'Overusing <code>!</code> to silence "possibly undefined". It hides real bugs; check the value instead.',
    'Using <code>||</code> for defaults when 0 or "" are valid values. Use <code>??</code>.'
  ],
  recap: [
    '<code>A | B</code> means a value of type A or of type B.',
    'On a union you can only use what every member supports, until you narrow it.',
    'Literal unions like <code>"up" | "down"</code> list exact allowed values.',
    '<code>as const</code> keeps literal types and makes things readonly.',
    '<code>??</code>, <code>?.</code> handle <code>null</code>/<code>undefined</code>; <code>!</code> is an unchecked assertion.'
  ],
  exercises: [
    {
      id: 'un-size',
      title: 'Only these sizes',
      instructions: `<p>Create <code>type Size = "S" | "M" | "L"</code> and write <code>price(size: Size): number</code> returning 3, 4 and 5. Passing <code>"XL"</code> must be a type error.</p>`,
      starter: ts`function price(size: string): number {
  if (size === "S") return 3;
  if (size === "M") return 4;
  return 5;
}`,
      hint: 'type Size = "S" | "M" | "L"; then change the parameter type to Size.',
      solution: ts`type Size = "S" | "M" | "L";

function price(size: Size): number {
  if (size === "S") return 3;
  if (size === "M") return 4;
  return 5;
}`,
      tests: ts`
// @check: Size is "S" | "M" | "L"
typeIs<Equal<Size, "S" | "M" | "L">>();
// @check: "XL" is rejected
// @ts-expect-error
price("XL");
// @end
test('prices', () => assertEqual([price("S"), price("M"), price("L")], [3, 4, 5]));
`
    },
    {
      id: 'un-format',
      title: 'Format a string or a number',
      instructions: `<p>Write <code>formatId(id: string | number): string</code>: numbers are padded to 5 digits with zeros and get <code>"N-"</code> in front (<code>42</code> → <code>"N-00042"</code>); strings are trimmed and upper-cased with <code>"S-"</code> in front (<code>" ab7 "</code> → <code>"S-AB7"</code>).</p>`,
      starter: ts`function formatId(id: string | number): string {
  return id.toUpperCase();
}`,
      hint: 'if (typeof id === "number") return "N-" + String(id).padStart(5, "0");',
      solution: ts`function formatId(id: string | number): string {
  if (typeof id === "number") return "N-" + String(id).padStart(5, "0");
  return "S-" + id.trim().toUpperCase();
}`,
      tests: ts`
test('numbers', () => { assertEqual(formatId(42), "N-00042"); assertEqual(formatId(123456), "N-123456"); });
test('strings', () => assertEqual(formatId(" ab7 "), "S-AB7"));
`
    },
    {
      id: 'un-const',
      title: 'Keep the literal',
      instructions: `<p><code>applyTheme</code> only accepts <code>"light" | "dark"</code>, so the last line is a type error. Fix it by adding <code>as const</code> to the <code>defaults</code> object (do not change <code>applyTheme</code>).</p>`,
      starter: ts`type Theme = "light" | "dark";
function applyTheme(theme: Theme): string {
  return "Theme set to " + theme;
}

const defaults = { theme: "dark", size: 14 };
console.log(applyTheme(defaults.theme));`,
      hint: 'const defaults = { theme: "dark", size: 14 } as const;',
      solution: ts`type Theme = "light" | "dark";
function applyTheme(theme: Theme): string {
  return "Theme set to " + theme;
}

const defaults = { theme: "dark", size: 14 } as const;
console.log(applyTheme(defaults.theme));`,
      tests: ts`
// @check: defaults.theme is the literal "dark"
typeIs<Equal<typeof defaults.theme, "dark">>();
// @check: defaults is readonly
// @ts-expect-error
() => { defaults.size = 20; };
// @end
test('prints', () => assertEqual(output(), ["Theme set to dark"]));
`
    },
    {
      id: 'un-nullish',
      title: 'Safe defaults',
      instructions: `<p>Write <code>volume(settings?: { audio?: { level?: number } }): number</code> that returns the level, or <code>50</code> if anything along the way is missing. A level of <code>0</code> is valid and must be returned as 0! Use <code>?.</code> and <code>??</code>.</p>`,
      starter: ts`function volume(settings?: { audio?: { level?: number } }): number {
  return settings.audio.level || 50;
}`,
      hint: 'return settings?.audio?.level ?? 50;',
      solution: ts`function volume(settings?: { audio?: { level?: number } }): number {
  return settings?.audio?.level ?? 50;
}`,
      tests: ts`
test('a level', () => assertEqual(volume({ audio: { level: 80 } }), 80));
test('zero is kept', () => assertEqual(volume({ audio: { level: 0 } }), 0));
test('missing parts', () => { assertEqual(volume({ audio: {} }), 50); assertEqual(volume({}), 50); assertEqual(volume(), 50); });
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>string | number</code> mean?',
      options: ['A value that is both a string and a number', 'A value that is a string or a number', 'An array of strings and numbers', 'A string that contains a number'],
      answer: 1,
      explain: 'A union: one or the other.'
    },
    {
      q: 'Given <code>x: string | number</code>, is <code>x.toFixed()</code> allowed?',
      options: ['Yes', 'No: x might be a string. Narrow it first', 'Only at run time', 'Only with ??'],
      answer: 1,
      explain: 'Only members shared by every type in the union are allowed.'
    },
    {
      q: 'Which value is allowed for <code>type Dice = 1 | 2 | 3 | 4 | 5 | 6</code>?',
      options: ['0', '3', '"3"', '7'],
      answer: 1,
      explain: 'Only those exact number literals.'
    },
    {
      q: 'What does <code>as const</code> do to <code>{ mode: "dark" }</code>?',
      options: ['Converts it to a string', 'Keeps mode as the literal "dark" and makes it readonly', 'Freezes the object at run time', 'Nothing'],
      answer: 1,
      explain: 'as const keeps literal types and adds readonly, at the type level only.'
    },
    {
      q: 'What is <code>0 ?? 10</code>?',
      options: ['10', '0', 'undefined', 'An error'],
      answer: 1,
      explain: '?? only falls back for null and undefined; 0 is kept.'
    },
    {
      q: 'What does <code>user?.name</code> give when user is undefined?',
      options: ['An error', 'undefined', 'null', '""'],
      answer: 1,
      explain: 'Optional chaining stops and returns undefined.'
    }
  ],
  project: {
    id: 'un-traffic',
    title: 'Project: Traffic light controller',
    instructions: `<p>Model a traffic light with literal unions.</p>
      <ol>
        <li><code>type Light = "red" | "amber" | "green"</code></li>
        <li><code>next(light: Light): Light</code>: red → green → amber → red.</li>
        <li><code>duration(light: Light): number</code>: seconds for each: red 30, amber 4, green 25.</li>
        <li><code>simulate(start: Light, steps: number): Light[]</code>: the list of lights, starting with <code>start</code>, with <code>steps</code> more changes after it.</li>
        <li><code>parseLight(text: string): Light | null</code>: turns user text like <code>" GREEN "</code> into <code>"green"</code>, or <code>null</code> if it is not a light.</li>
        <li><code>totalTime(lights: Light[]): number</code>: the sum of the durations.</li>
      </ol>`,
    starter: ts`type Light = "red" | "amber" | "green";
`,
    hint: 'In parseLight: const t = text.trim().toLowerCase(); if (t === "red" || t === "amber" || t === "green") return t; return null;  (inside that if, t is narrowed to Light!)',
    solution: ts`type Light = "red" | "amber" | "green";

function next(light: Light): Light {
  if (light === "red") return "green";
  if (light === "green") return "amber";
  return "red";
}

function duration(light: Light): number {
  if (light === "red") return 30;
  if (light === "amber") return 4;
  return 25;
}

function simulate(start: Light, steps: number): Light[] {
  const lights: Light[] = [start];
  for (let i = 0; i < steps; i++) lights.push(next(lights[lights.length - 1]));
  return lights;
}

function parseLight(text: string): Light | null {
  const t = text.trim().toLowerCase();
  if (t === "red" || t === "amber" || t === "green") return t;
  return null;
}

function totalTime(lights: Light[]): number {
  return lights.reduce((sum, l) => sum + duration(l), 0);
}`,
    tests: ts`
// @check: the functions have the right types
typeIs<Equal<typeof next, (light: Light) => Light>>();
typeIs<Equal<typeof parseLight, (text: string) => Light | null>>();
// @end
test('next', () => assertEqual([next("red"), next("green"), next("amber")], ["green", "amber", "red"]));
test('simulate', () => assertEqual(simulate("red", 4), ["red", "green", "amber", "red", "green"]));
test('parseLight', () => { assertEqual(parseLight(" GREEN "), "green"); assertEqual(parseLight("blue"), null); });
test('totalTime', () => assertEqual(totalTime(simulate("red", 2)), 59));
`,
    stretch: [
      'Add a flashing <code>"amber-flash"</code> state for night mode.',
      'Make <code>next</code> use an object <code>{ red: "green", ... }</code> typed as <code>Record&lt;Light, Light&gt;</code>.'
    ]
  }
});

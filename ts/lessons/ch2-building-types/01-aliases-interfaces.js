window.LESSONS.push({
  id: 'aliases-interfaces',
  title: 'Type Aliases and Interfaces',
  summary: 'Two ways to name a type: type aliases and interfaces. How to extend them, how interfaces merge, and how to choose between them.',
  sections: [
    {
      heading: 'Type aliases',
      html: `
        <p>A <b>type alias</b> gives a name to any type with the <code>type</code> keyword. The name is just a nickname: using it is exactly the same as writing the type out in full.</p>
        <pre>type UserId = string;
type Point = { x: number; y: number };
type Pair = [string, number];
type Callback = (error: Error | null) =&gt; void;</pre>
        <p>Aliases can name <b>anything</b>: primitives, objects, tuples, functions, unions. Type names start with a capital letter by convention.</p>`,
      examples: [
        {
          code: ts`type Celsius = number;
type Reading = { place: string; temp: Celsius; time: string };

const readings: Reading[] = [
  { place: "Oslo", temp: -3, time: "08:00" },
  { place: "Rome", temp: 14, time: "08:00" }
];

const warmest = readings.reduce((a, b) => (b.temp > a.temp ? b : a));
console.log(warmest.place, warmest.temp);`,
          expect: 'Rome 14'
        }
      ],
      tip: 'An alias like <code>type Celsius = number</code> does not create a new type: any number fits. If you need to keep Celsius and Fahrenheit apart, see "branded types" in Chapter 7.'
    },
    {
      heading: 'Interfaces',
      html: `
        <p>An <b>interface</b> is another way to name an <b>object</b> type. It looks like a class without any code:</p>
        <pre>interface User {
  id: number;
  name: string;
  email?: string;
  readonly createdAt: Date;
}</pre>
        <p>For a plain object shape, <code>interface User { ... }</code> and <code>type User = { ... }</code> are almost interchangeable: same optional and readonly properties, same structural typing, same error messages.</p>`,
      examples: [
        {
          code: ts`interface Song {
  title: string;
  artist: string;
  seconds: number;
  play(): string;          // a method
}

const song: Song = {
  title: "Clocks",
  artist: "Coldplay",
  seconds: 307,
  play() {
    return "Playing " + this.title + " (" + Math.floor(this.seconds / 60) + " min)";
  }
};
console.log(song.play());`,
          expect: 'Playing Clocks (5 min)'
        }
      ]
    },
    {
      heading: 'Extending: building on other types',
      html: `
        <p>Interfaces can <b>extend</b> one or more other interfaces, copying in all their properties. Type aliases do the same job with an <b>intersection</b>, written <code>&amp;</code> (a whole lesson later in this chapter).</p>
        <pre>interface Animal { name: string }
interface Dog extends Animal { breed: string }

type Animal2 = { name: string };
type Dog2 = Animal2 &amp; { breed: string };</pre>`,
      examples: [
        {
          code: ts`interface Shape {
  color: string;
}
interface HasPosition {
  x: number;
  y: number;
}
interface Circle extends Shape, HasPosition {
  radius: number;
}

const c: Circle = { color: "red", x: 0, y: 0, radius: 5 };

type Square = Shape & HasPosition & { side: number };
const s: Square = { color: "blue", x: 1, y: 1, side: 2 };

console.log(c.color, c.radius, s.color, s.side);`,
          expect: 'red 5 blue 2'
        },
        {
          caption: 'An extending interface cannot change a property into an incompatible type:',
          code: ts`interface Animal { legs: number }
interface Snake extends Animal { legs: string }`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Declaration merging',
      html: `
        <p>One thing only interfaces can do: if you declare the same interface name twice, the two declarations are <b>merged</b> into one. Libraries use this so you can add properties to their types (for example adding your own field to the browser's <code>Window</code>). Declaring a <code>type</code> alias twice is an error.</p>`,
      examples: [
        {
          code: ts`interface Settings {
  theme: string;
}
interface Settings {
  fontSize: number;    // merged into the same interface
}

const s: Settings = { theme: "dark", fontSize: 16 };
console.log(s);`,
          expect: "{ theme: 'dark', fontSize: 16 }"
        },
        {
          caption: 'A type alias cannot be declared twice:',
          code: ts`type Settings = { theme: string };
type Settings = { fontSize: number };`,
          expectError: true
        }
      ]
    },
    {
      heading: 'type or interface?',
      html: `
        <p>The TypeScript team's own advice is short: <b>use <code>interface</code> for object shapes, until you need a feature that only <code>type</code> has</b>. Many teams simply prefer <code>type</code> everywhere. Both are fine; being consistent matters more.</p>
        <table class="tbl">
          <tr><th></th><th><code>interface</code></th><th><code>type</code></th></tr>
          <tr><td>Object shapes</td><td>✓</td><td>✓</td></tr>
          <tr><td>Unions, tuples, primitives, functions</td><td>✕</td><td>✓</td></tr>
          <tr><td>Extend / combine</td><td><code>extends</code></td><td><code>&amp;</code></td></tr>
          <tr><td>Declaration merging</td><td>✓</td><td>✕</td></tr>
          <tr><td>Mapped and conditional types (Chapter 5)</td><td>✕</td><td>✓</td></tr>
          <tr><td>Classes can <code>implement</code> it</td><td>✓</td><td>✓ (object types only)</td></tr>
        </table>`
    },
    {
      heading: 'Methods, function properties and call signatures',
      html: `
        <p>There are two ways to put a function in an object type, and a third for "an object that can itself be called":</p>
        <ul>
          <li><b>Method syntax:</b> <code>greet(name: string): string</code></li>
          <li><b>Property syntax:</b> <code>greet: (name: string) =&gt; string</code></li>
          <li><b>Call signature:</b> <code>(name: string): string</code> with no name: the object itself is callable, and can have properties too.</li>
        </ul>`,
      examples: [
        {
          code: ts`interface Formatter {
  (value: number): string;     // call signature: a Formatter can be called
  unit: string;                // ...and has a property
}

const kilometres = ((value: number) => value.toFixed(1) + " km") as Formatter;
kilometres.unit = "km";

console.log(kilometres(12.345), kilometres.unit);`,
          expect: '12.3 km km'
        }
      ]
    }
  ],
  mistakes: [
    'Thinking <code>type Meters = number</code> stops you from passing seconds. An alias is just another name for the same type.',
    'Trying to write a union with <code>interface</code>. Unions need <code>type</code>.',
    'Accidentally merging two interfaces with the same name in one file, then wondering where the extra properties came from.',
    'Mixing styles randomly. Pick a rule (for example: interface for objects, type for everything else) and stick to it.'
  ],
  recap: [
    '<code>type Name = ...</code> names any type; it is a nickname, not a new type.',
    '<code>interface Name { ... }</code> names an object type.',
    'Interfaces combine with <code>extends</code>; aliases with <code>&amp;</code>.',
    'Interfaces with the same name merge; aliases cannot be redeclared.',
    'Only <code>type</code> can name unions, tuples, primitives and the advanced types of Chapter 5.'
  ],
  exercises: [
    {
      id: 'ai-alias',
      title: 'Name your types',
      instructions: `<p>Create these type aliases:</p>
        <ul><li><code>Id</code>: a <code>string</code></li><li><code>Coordinates</code>: a tuple of two numbers <code>[number, number]</code></li><li><code>Place</code>: an object with <code>id: Id</code>, <code>name: string</code> and <code>at: Coordinates</code></li></ul>
        <p>Then create <code>const tower: Place</code> for the Eiffel Tower with id <code>"p1"</code> at <code>[48.858, 2.294]</code>.</p>`,
      starter: ts`// type Id = ...
`,
      hint: 'type Coordinates = [number, number]; type Place = { id: Id; name: string; at: Coordinates };',
      solution: ts`type Id = string;
type Coordinates = [number, number];
type Place = { id: Id; name: string; at: Coordinates };

const tower: Place = { id: "p1", name: "Eiffel Tower", at: [48.858, 2.294] };`,
      tests: ts`
// @check: Id, Coordinates and Place are right
typeIs<Equal<Id, string>>();
typeIs<Equal<Coordinates, [number, number]>>();
typeIs<Equal<Place, { id: Id; name: string; at: Coordinates }>>();
// @end
test('tower', () => assertEqual(tower, { id: "p1", name: "Eiffel Tower", at: [48.858, 2.294] }));
`
    },
    {
      id: 'ai-extends',
      title: 'Extend an interface',
      instructions: `<p>Create <code>interface Person { name: string; age: number }</code> and <code>interface Employee extends Person { company: string; salary?: number }</code>. Then write <code>badge(e: Employee): string</code> returning <code>"Ada (36) @ Analytical Engines"</code>.</p>`,
      starter: ts`interface Person {}

interface Employee {}

function badge(e: Employee): string {
  return "";
}`,
      hint: 'interface Employee extends Person { company: string; salary?: number }',
      solution: ts`interface Person {
  name: string;
  age: number;
}

interface Employee extends Person {
  company: string;
  salary?: number;
}

function badge(e: Employee): string {
  return e.name + " (" + e.age + ") @ " + e.company;
}`,
      tests: ts`
// @check: an Employee is a Person
const p: Person = { name: "x", age: 1 };
const asPerson: Person = { name: "A", age: 1, company: "C" } as Employee;
// @check: Employee has company and optional salary
typeIs<Equal<Employee["company"], string>>();
typeIs<Equal<Employee["salary"], number | undefined>>();
// @end
test('badge', () => assertEqual(badge({ name: "Ada", age: 36, company: "Analytical Engines" }), "Ada (36) @ Analytical Engines"));
`
    },
    {
      id: 'ai-merge',
      title: 'Add a property by merging',
      instructions: `<p>A library declared <code>interface Config { url: string }</code>. <b>Without editing it</b>, declare <code>Config</code> again below so that it also has <code>retries: number</code>. Then the <code>config</code> object type-checks.</p>`,
      starter: ts`// --- from a library (do not change) ---
interface Config {
  url: string;
}
// --- your code ---

const config: Config = { url: "https://api.example.com", retries: 3 };
console.log(config.retries);`,
      hint: 'interface Config { retries: number } merges into the one above.',
      solution: ts`// --- from a library (do not change) ---
interface Config {
  url: string;
}
// --- your code ---
interface Config {
  retries: number;
}

const config: Config = { url: "https://api.example.com", retries: 3 };
console.log(config.retries);`,
      tests: ts`
// @check: Config has url and retries
typeIs<Equal<Config["retries"], number>>();
typeIs<Equal<Config["url"], string>>();
// @end
test('prints 3', () => assertEqual(output(), ["3"]));
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>type Age = number</code> create?',
      options: ['A new type that only accepts ages', 'Another name for number', 'A class', 'A variable'],
      answer: 1,
      explain: 'Aliases are nicknames. Any number fits Age.'
    },
    {
      q: 'Which can <code>interface</code> NOT describe?',
      options: ['An object with methods', 'A union like <code>"a" | "b"</code>', 'An object with optional properties', 'A callable object'],
      answer: 1,
      explain: 'Unions need a type alias.'
    },
    {
      q: 'What happens when you declare <code>interface A { x: number }</code> and later <code>interface A { y: number }</code>?',
      options: ['An error', 'The second replaces the first', 'They merge: A has x and y', 'Only x is kept'],
      answer: 2,
      explain: 'Interfaces with the same name merge (declaration merging).'
    },
    {
      q: 'How do you combine two type aliases into one object type?',
      options: ['<code>A + B</code>', '<code>A | B</code>', '<code>A &amp; B</code>', '<code>A extends B</code>'],
      answer: 2,
      explain: 'An intersection with & has the properties of both.'
    },
    {
      q: 'What is <code>(value: number): string</code> inside an interface?',
      options: ['A method called value', 'A call signature: the object itself can be called', 'A syntax error', 'A constructor'],
      answer: 1,
      explain: 'A signature with no name makes the object callable.'
    }
  ],
  project: {
    id: 'ai-library',
    title: 'Project: Media library types',
    instructions: `<p>Design types for a media library, then use them.</p>
      <ol>
        <li><code>interface Media { readonly id: number; title: string; year: number }</code></li>
        <li><code>interface Movie extends Media { kind: "movie"; minutes: number }</code> and <code>interface Album extends Media { kind: "album"; tracks: string[] }</code></li>
        <li><code>type Item = Movie | Album</code> (a union: an Item is one or the other).</li>
        <li><code>summary(item: Item): string</code>: movies give <code>"Up (2009), 96 min"</code>; albums give <code>"Blue (1971), 10 tracks"</code>. Check <code>item.kind</code> to know which one you have.</li>
        <li><code>totalMinutes(items: Item[]): number</code>: the sum of the minutes of the movies only.</li>
      </ol>`,
    starter: ts`interface Media {}
`,
    hint: 'if (item.kind === "movie") { ... item.minutes ... } else { ... item.tracks.length ... }. TypeScript knows which one it is inside each branch. You will learn exactly how in the next lessons!',
    solution: ts`interface Media {
  readonly id: number;
  title: string;
  year: number;
}

interface Movie extends Media {
  kind: "movie";
  minutes: number;
}

interface Album extends Media {
  kind: "album";
  tracks: string[];
}

type Item = Movie | Album;

function summary(item: Item): string {
  const head = item.title + " (" + item.year + "), ";
  if (item.kind === "movie") return head + item.minutes + " min";
  return head + item.tracks.length + " tracks";
}

function totalMinutes(items: Item[]): number {
  let total = 0;
  for (const item of items) {
    if (item.kind === "movie") total += item.minutes;
  }
  return total;
}`,
    tests: ts`
// @check: Movie and Album extend Media
const m: Media = { id: 1, title: "t", year: 1 } as Movie;
const a: Media = { id: 1, title: "t", year: 1 } as Album;
// @check: Item is Movie | Album
typeIs<Equal<Item, Movie | Album>>();
// @end
const up: Movie = { id: 1, title: "Up", year: 2009, kind: "movie", minutes: 96 };
const blue: Album = { id: 2, title: "Blue", year: 1971, kind: "album", tracks: ["All I Want", "My Old Man", "Little Green", "Carey", "Blue", "California", "This Flight Tonight", "River", "A Case of You", "The Last Time I Saw Richard"] };
const her: Movie = { id: 3, title: "Her", year: 2013, kind: "movie", minutes: 126 };
test('movie summary', () => assertEqual(summary(up), "Up (2009), 96 min"));
test('album summary', () => assertEqual(summary(blue), "Blue (1971), 10 tracks"));
test('totalMinutes', () => assertEqual(totalMinutes([up, blue, her]), 222));
`,
    stretch: [
      'Add a <code>Podcast</code> type with <code>episodes: number</code> and handle it everywhere.',
      'Use declaration merging to add <code>rating?: number</code> to <code>Media</code>.'
    ]
  }
});

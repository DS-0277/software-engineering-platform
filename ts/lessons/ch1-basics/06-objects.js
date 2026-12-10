window.LESSONS.push({
  id: 'objects',
  title: 'Object Types',
  summary: 'Describe the shape of objects: properties, optional and readonly properties, nesting, index signatures, excess property checks, and structural typing.',
  sections: [
    {
      heading: 'Describing an object\'s shape',
      html: `
        <p>An <b>object type</b> lists the properties an object has and the type of each one. It looks like an object, but with types where the values would be, separated by <code>;</code> or <code>,</code>.</p>
        <pre>{ name: string; age: number }</pre>
        <p>You can write it inline, but it is usually clearer to give it a name with <code>type</code> (a <b>type alias</b>). Chapter 2 compares this with <code>interface</code>, which does almost the same job.</p>`,
      examples: [
        {
          code: ts`type User = {
  name: string;
  age: number;
  email: string;
};

const ada: User = { name: "Ada", age: 36, email: "ada@example.com" };

function introduce(user: User): string {
  return user.name + " (" + user.age + ")";
}
console.log(introduce(ada));`,
          expect: 'Ada (36)'
        },
        {
          caption: 'A missing property, or one with the wrong type, is an error:',
          code: ts`type User = { name: string; age: number; email: string };
const alan: User = { name: "Alan", age: "41" };`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Optional properties',
      html: `
        <p>Add <code>?</code> after a property name to make it optional. Its type then includes <code>undefined</code>, so you must check it before use. The optional chaining operator <code>?.</code> and the nullish operator <code>??</code> make this short.</p>`,
      examples: [
        {
          code: ts`type Product = {
  title: string;
  price: number;
  discount?: number;      // may be missing
};

function finalPrice(p: Product): number {
  return p.price - (p.discount ?? 0);
}

const book: Product = { title: "TS Handbook", price: 30 };
const pen: Product = { title: "Pen", price: 3, discount: 1 };
console.log(finalPrice(book), finalPrice(pen));`,
          expect: '30 2'
        }
      ]
    },
    {
      heading: 'Readonly properties',
      html: `
        <p><code>readonly</code> in front of a property means it can be set when the object is created, but never changed afterwards. Like all types, this is checked at compile time only.</p>`,
      examples: [
        {
          code: ts`type Account = {
  readonly id: string;
  balance: number;
};

const acc: Account = { id: "A-17", balance: 100 };
acc.balance += 50;       // fine
console.log(acc);
acc.id = "B-99";         // error: id is readonly`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Nested objects and arrays of objects',
      html: `
        <p>Property types can be any type: other object types, arrays, tuples, unions. Building bigger types out of smaller named ones keeps them readable.</p>`,
      examples: [
        {
          code: ts`type Address = { city: string; country: string };
type Customer = {
  name: string;
  address: Address;
  orders: { id: number; total: number }[];
};

const c: Customer = {
  name: "Mo",
  address: { city: "Cairo", country: "Egypt" },
  orders: [{ id: 1, total: 20 }, { id: 2, total: 35 }]
};

const spent = c.orders.reduce((sum, o) => sum + o.total, 0);
console.log(c.name + " from " + c.address.city + " spent " + spent);`,
          expect: 'Mo from Cairo spent 55'
        }
      ]
    },
    {
      heading: 'Index signatures: objects used as dictionaries',
      html: `
        <p>Sometimes you do not know the property names in advance, for example a word count where every word is a key. An <b>index signature</b> says "any string key, and every value has this type":</p>
        <pre>{ [word: string]: number }</pre>
        <p>The built-in <code>Record&lt;string, number&gt;</code> means the same thing. For real dictionaries, a <code>Map&lt;string, number&gt;</code> is often an even better choice.</p>`,
      examples: [
        {
          code: ts`const counts: { [word: string]: number } = {};
const text = "the cat and the hat";

for (const word of text.split(" ")) {
  counts[word] = (counts[word] ?? 0) + 1;
}
console.log(counts);

const prices: Record<string, number> = { apple: 0.5, pear: 0.75 };
console.log(prices["pear"]);`,
          expect: "{ the: 2, cat: 1, and: 1, hat: 1 }\n0.75"
        }
      ]
    },
    {
      heading: 'Structural typing: shape is what matters',
      html: `
        <p>Here is the most important idea in this lesson. TypeScript is <b>structurally typed</b>: a value fits a type if it <b>has the right shape</b>, no matter where it came from or what it is called. Many other languages (Java, C#) are <i>nominal</i>: there a value must be declared as that exact named type.</p>
        <p>So an object with <b>extra</b> properties still fits a type that needs fewer: a <code>{ name, age, email }</code> object can be passed wherever <code>{ name: string }</code> is needed, because it has everything required. This is sometimes called "duck typing": if it walks like a duck and quacks like a duck, it is a duck.</p>`,
      examples: [
        {
          code: ts`type Named = { name: string };

function hello(thing: Named): string {
  return "Hello, " + thing.name;
}

const robot = { name: "R2", model: "astromech", beeps: 12 };
const city = { name: "Oslo", population: 700000 };

console.log(hello(robot));   // fine: robot HAS a name (and more)
console.log(hello(city));    // fine too
// hello({ title: "x" })     // would be an error: no name`,
          expect: 'Hello, R2\nHello, Oslo'
        }
      ]
    },
    {
      heading: 'Excess property checks',
      html: `
        <p>There is one exception to "extra properties are fine". When you write an object literal <b>directly</b> where a type is expected, TypeScript checks for properties the type does not mention. An unknown property in a fresh literal is almost always a typo (<code>colour</code> instead of <code>color</code>), so it is reported.</p>
        <p>If the object is first stored in a variable, the check does not happen: then the normal structural rule applies.</p>`,
      examples: [
        {
          code: ts`type Options = { color?: string; size?: number };

function draw(opts: Options) {
  console.log("drawing with", opts);
}

draw({ color: "red", size: 3 });
draw({ colour: "red" });   // error: did you mean 'color'?`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Destructuring with types',
      html: `
        <p>When you destructure a parameter, the type goes after the whole pattern, not inside it. (Inside a pattern, <code>{ name: n }</code> means "rename name to n", which is JavaScript.)</p>`,
      examples: [
        {
          code: ts`type Point = { x: number; y: number };

function distance({ x, y }: Point): number {
  return Math.sqrt(x * x + y * y);
}

function move({ x, y }: Point, { dx = 0, dy = 0 }: { dx?: number; dy?: number }): Point {
  return { x: x + dx, y: y + dy };
}

console.log(distance({ x: 3, y: 4 }));
console.log(move({ x: 1, y: 1 }, { dy: 5 }));`,
          expect: '5\n{ x: 1, y: 6 }'
        }
      ]
    }
  ],
  mistakes: [
    'Writing types inside a destructuring pattern: <code>({ x: number })</code> renames x. Write <code>({ x }: { x: number })</code>.',
    'Using an optional property without handling <code>undefined</code>. Use <code>??</code>, <code>?.</code> or an if.',
    'Being surprised that extra properties are allowed. TypeScript is structural; only fresh object literals get the excess property check.',
    'Thinking <code>readonly</code> freezes an object at run time. Use <code>Object.freeze</code> for that.'
  ],
  recap: [
    'Object types list properties and their types: <code>{ name: string; age: number }</code>. Name them with <code>type</code>.',
    '<code>prop?: T</code> is optional; <code>readonly prop: T</code> cannot be reassigned.',
    'Index signatures <code>{ [key: string]: T }</code> (or <code>Record&lt;string, T&gt;</code>) describe dictionaries.',
    'Structural typing: a value fits a type if it has at least the required properties with the right types.',
    'Object literals written directly get an extra check for unknown properties (usually typos).'
  ],
  exercises: [
    {
      id: 'obj-type',
      title: 'Describe a book',
      instructions: `<p>Create a type <code>Book</code> with <code>title</code> (string), <code>author</code> (string), <code>year</code> (number) and an optional <code>tags</code> (array of strings). Then write <code>describe(book: Book): string</code> that returns <code>"Dune by Frank Herbert (1965)"</code>, followed by <code>" [sci-fi, classic]"</code> when there are tags.</p>`,
      starter: ts`type Book = {};

function describe(book: Book): string {
  return "";
}`,
      hint: 'type Book = { title: string; author: string; year: number; tags?: string[] }. Add the tags part only if book.tags is defined and not empty.',
      solution: ts`type Book = {
  title: string;
  author: string;
  year: number;
  tags?: string[];
};

function describe(book: Book): string {
  let text = book.title + " by " + book.author + " (" + book.year + ")";
  if (book.tags && book.tags.length > 0) text += " [" + book.tags.join(", ") + "]";
  return text;
}`,
      tests: ts`
// @check: Book has the right properties
typeIs<Equal<Book, { title: string; author: string; year: number; tags?: string[] }>>();
// @end
test('without tags', () => assertEqual(describe({ title: "Dune", author: "Frank Herbert", year: 1965 }), "Dune by Frank Herbert (1965)"));
test('with tags', () => assertEqual(describe({ title: "Dune", author: "Frank Herbert", year: 1965, tags: ["sci-fi", "classic"] }), "Dune by Frank Herbert (1965) [sci-fi, classic]"));
`
    },
    {
      id: 'obj-readonly',
      title: 'Protect the id',
      instructions: `<p>Change the <code>Ticket</code> type so that <code>id</code> is <code>readonly</code>. Then the last line becomes a type error: fix the code by <b>creating a new ticket</b> with the spread operator instead of changing the old one (<code>{ ...ticket, id: "T-2" }</code>), stored in <code>copy</code>.</p>`,
      starter: ts`type Ticket = { id: string; seat: string };

const ticket: Ticket = { id: "T-1", seat: "14C" };
ticket.id = "T-2";
const copy = ticket;
console.log(ticket.id, copy.id);`,
      hint: 'type Ticket = { readonly id: string; seat: string }; then const copy: Ticket = { ...ticket, id: "T-2" };',
      solution: ts`type Ticket = { readonly id: string; seat: string };

const ticket: Ticket = { id: "T-1", seat: "14C" };
const copy: Ticket = { ...ticket, id: "T-2" };
console.log(ticket.id, copy.id);`,
      tests: ts`
// @check: id is readonly
// @ts-expect-error
() => { ticket.id = "X"; };
// @end
test('the old ticket is unchanged', () => assertEqual(ticket, { id: "T-1", seat: "14C" }));
test('the copy has the new id', () => assertEqual(copy, { id: "T-2", seat: "14C" }));
test('prints T-1 T-2', () => assertEqual(output(), ["T-1 T-2"]));
`
    },
    {
      id: 'obj-index',
      title: 'Count the letters',
      instructions: `<p>Write <code>letterCounts(text: string): Record&lt;string, number&gt;</code> that counts each letter, ignoring case and skipping anything that is not a letter a–z. <code>letterCounts("Aha!")</code> → <code>{ a: 2, h: 1 }</code>.</p>`,
      starter: ts`function letterCounts(text: string) {
  const counts = {};
  return counts;
}`,
      hint: 'const counts: Record<string, number> = {}; loop over text.toLowerCase(); if (/[a-z]/.test(ch)) counts[ch] = (counts[ch] ?? 0) + 1;',
      solution: ts`function letterCounts(text: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const ch of text.toLowerCase()) {
    if (/[a-z]/.test(ch)) counts[ch] = (counts[ch] ?? 0) + 1;
  }
  return counts;
}`,
      tests: ts`
// @check: returns Record<string, number>
typeIs<Equal<ReturnType<typeof letterCounts>, Record<string, number>>>();
// @end
test('Aha!', () => assertEqual(letterCounts("Aha!"), { a: 2, h: 1 }));
test('empty', () => assertEqual(letterCounts("123 ?"), {}));
`
    },
    {
      id: 'obj-structural',
      title: 'Anything with an area',
      instructions: `<p>Create a type <code>HasArea = { area: () =&gt; number }</code> and a function <code>totalArea(shapes: HasArea[]): number</code>. Then make two different objects, <code>square</code> (side 3, area 9) and <code>circle</code> (radius 1, area <code>Math.PI</code>), each with <b>extra</b> properties of their own, and pass both to <code>totalArea</code>. Store the result in <code>total</code>.</p>`,
      starter: ts`type HasArea = {};

function totalArea(shapes: HasArea[]): number {
  return 0;
}

const square = { side: 3 };
const circle = { radius: 1 };
const total = totalArea([square, circle]);`,
      hint: 'const square = { side: 3, area() { return this.side * this.side; } } works, or area: () => 9.',
      solution: ts`type HasArea = { area: () => number };

function totalArea(shapes: HasArea[]): number {
  return shapes.reduce((sum, s) => sum + s.area(), 0);
}

const square = { side: 3, area: () => 3 * 3 };
const circle = { radius: 1, area: () => Math.PI * 1 * 1 };
const total = totalArea([square, circle]);`,
      tests: ts`
// @check: HasArea has an area method returning number
typeIs<Equal<HasArea, { area: () => number }>>();
// @check: square and circle keep their extra properties
expectType<number>(square.side);
expectType<number>(circle.radius);
// @end
test('total is 9 + pi', () => assertEqual(total, 9 + Math.PI));
test('empty list', () => assertEqual(totalArea([]), 0));
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>discount?: number</code> mean in an object type?',
      options: ['discount may be null', 'discount may be missing; its type is number | undefined', 'discount is readonly', 'discount is any'],
      answer: 1,
      explain: 'The ? makes the property optional.'
    },
    {
      q: 'TypeScript is "structurally typed". What does that mean?',
      options: ['Types must have the same name to match', 'A value fits a type if it has the required shape', 'Types are checked at run time', 'Only classes have types'],
      answer: 1,
      explain: 'Shape, not name, decides compatibility.'
    },
    {
      q: 'Why is <code>draw({ colour: "red" })</code> an error when Options has <code>color?</code>?',
      options: ['Strings are not allowed', 'Excess property check: object literals may not have unknown properties', 'Because colour is British', 'It is not an error'],
      answer: 1,
      explain: 'A fresh object literal with a property the type does not know about is reported, catching typos.'
    },
    {
      q: 'Which type describes "any string key, number values"?',
      options: ['<code>{ string: number }</code>', '<code>{ [key: string]: number }</code>', '<code>[string, number]</code>', '<code>string[]</code>'],
      answer: 1,
      explain: 'An index signature, the same as Record<string, number>.'
    },
    {
      q: 'Can <code>{ name: "R2", model: "x" }</code> be passed to a parameter of type <code>{ name: string }</code> when it is stored in a variable first?',
      options: ['No, model is extra', 'Yes: it has the required name property', 'Only with as', 'Only if model is optional'],
      answer: 1,
      explain: 'Extra properties are fine for a value from a variable; structural typing only needs what is required.'
    },
    {
      q: 'How do you type a destructured parameter?',
      options: ['<code>({ x: number, y: number })</code>', '<code>({ x, y }: { x: number; y: number })</code>', '<code>({ number x, number y })</code>', 'You cannot'],
      answer: 1,
      explain: 'The type annotation goes after the whole pattern.'
    }
  ],
  project: {
    id: 'obj-inventory',
    title: 'Project: Shop inventory',
    instructions: `<p>Model a small shop.</p>
      <ol>
        <li>Create <code>type Item = { readonly sku: string; name: string; price: number; stock: number; tags?: string[] }</code>.</li>
        <li>Create <code>type Inventory = Record&lt;string, Item&gt;</code> (the key is the sku) and a <code>const inventory: Inventory</code> with these items:
          <ul><li><code>A1</code>: "Mug", price 8, stock 12, tags ["kitchen"]</li><li><code>B2</code>: "Lamp", price 25, stock 0</li><li><code>C3</code>: "Plant", price 15, stock 4, tags ["home", "green"]</li></ul></li>
        <li><code>inStock(inv: Inventory): string[]</code>: the names of items with stock above 0, in sku order.</li>
        <li><code>stockValue(inv: Inventory): number</code>: the sum of price × stock.</li>
        <li><code>restock(inv: Inventory, sku: string, amount: number): Inventory</code>: returns a <b>new</b> inventory where that item's stock is increased; the old one must not change. Unknown skus return the inventory unchanged.</li>
        <li>Print <code>inStock(inventory)</code> and <code>stockValue(inventory)</code>.</li>
      </ol>`,
    starter: ts`type Item = {};
`,
    hint: 'Object.values(inv) gives the items. For restock: const item = inv[sku]; if (!item) return inv; return { ...inv, [sku]: { ...item, stock: item.stock + amount } };',
    solution: ts`type Item = { readonly sku: string; name: string; price: number; stock: number; tags?: string[] };
type Inventory = Record<string, Item>;

const inventory: Inventory = {
  A1: { sku: "A1", name: "Mug", price: 8, stock: 12, tags: ["kitchen"] },
  B2: { sku: "B2", name: "Lamp", price: 25, stock: 0 },
  C3: { sku: "C3", name: "Plant", price: 15, stock: 4, tags: ["home", "green"] }
};

function inStock(inv: Inventory): string[] {
  return Object.keys(inv).sort()
    .map((sku) => inv[sku])
    .filter((item) => item.stock > 0)
    .map((item) => item.name);
}

function stockValue(inv: Inventory): number {
  return Object.values(inv).reduce((sum, item) => sum + item.price * item.stock, 0);
}

function restock(inv: Inventory, sku: string, amount: number): Inventory {
  const item = inv[sku];
  if (!item) return inv;
  return { ...inv, [sku]: { ...item, stock: item.stock + amount } };
}

console.log(inStock(inventory), stockValue(inventory));`,
    tests: ts`
// @check: Item has the right shape, and sku is readonly
typeIs<Equal<Item, { readonly sku: string; name: string; price: number; stock: number; tags?: string[] }>>();
// @check: Inventory is Record<string, Item>
typeIs<Equal<Inventory, Record<string, Item>>>();
// @end
test('inStock', () => assertEqual(inStock(inventory), ["Mug", "Plant"]));
test('stockValue', () => assertEqual(stockValue(inventory), 156));
test('restock makes a new inventory', () => {
  const next = restock(inventory, "B2", 3);
  assertEqual(next.B2.stock, 3);
  assertEqual(inventory.B2.stock, 0);
  assertEqual(inStock(next), ["Mug", "Lamp", "Plant"]);
});
test('unknown sku', () => assertEqual(restock(inventory, "Z9", 1), inventory));
test('prints', () => assertEqual(output(), ["[ 'Mug', 'Plant' ] 156"]));
`,
    stretch: [
      'Add <code>byTag(inv, tag)</code> that returns the names of items with that tag.',
      'Try changing <code>inventory.A1.sku</code> and read the error.'
    ]
  }
});

window.LESSONS.push({
  id: 'objects',
  title: 'Objects',
  summary: 'Group related information together with names, like a mini profile card.',
  sections: [
    {
      heading: 'Objects group related data',
      html: `
        <p>An array is a list in order. An <b>object</b> is a collection of <b>named</b> pieces of information. Each piece is a <b>property</b>: a name (the key), a colon, and a value. Use curly braces <code>{ }</code> and commas.</p>
        <div class="visual">
          <div class="card-mini">
            <div class="row"><b>name</b><span>"Mina"</span></div>
            <div class="row"><b>age</b><span>28</span></div>
            <div class="row"><b>isStudent</b><span>true</span></div>
          </div>
        </div>
        <p>Read a property with a dot: <code>person.name</code>. Square brackets also work: <code>person["name"]</code>.</p>`,
      examples: [
        {
          code: `const person = {
  name: "Mina",
  age: 28,
  isStudent: true
};

console.log(person.name);
console.log(person["age"]);
console.log(person);`
        }
      ]
    },
    {
      heading: 'Changing an object',
      html: `
        <p>Change a value, add a new property, or remove one. Like arrays, a <code>const</code> object can still change inside.</p>`,
      examples: [
        {
          code: `const person = { name: "Mina", age: 28, isStudent: true };

person.age = 29;              // change
person.city = "Seoul";        // add
delete person.isStudent;      // remove

console.log(person);`
        }
      ]
    },
    {
      heading: 'Objects inside arrays',
      html: `
        <p>Real data is often a <b>list of objects</b>: a list of students, products, or messages. All the array tools from Lesson 2.2 work on them.</p>`,
      examples: [
        {
          code: `const students = [
  { name: "Ana", score: 90 },
  { name: "Ben", score: 72 },
  { name: "Cy", score: 85 }
];

const names = students.map((s) => s.name);
const passed = students.filter((s) => s.score >= 80);

console.log(names);
console.log(passed);`
        }
      ]
    },
    {
      heading: 'Looking inside an object',
      html: `
        <ul>
          <li><code>Object.keys(obj)</code> gives an array of the names.</li>
          <li><code>Object.values(obj)</code> gives an array of the values.</li>
          <li><code>Object.entries(obj)</code> gives an array of <code>[name, value]</code> pairs. In a loop, <code>const [key, value]</code> unpacks each pair into two variables. (This is a quick preview of <b>destructuring</b>, which Lesson 2.5 explains.)</li>
        </ul>`,
      examples: [
        {
          code: `const car = { brand: "Toyota", year: 2020 };

console.log(Object.keys(car));
console.log(Object.values(car));

for (const [key, value] of Object.entries(car)) {
  console.log(key + " = " + value);
}`
        }
      ]
    },
    {
      heading: 'Methods and this',
      html: `
        <p>A property can hold a <b>function</b>. We call that a <b>method</b>. Inside a method, the word <code>this</code> means "the object I belong to".</p>`,
      examples: [
        {
          code: `const dog = {
  name: "Rex",
  bark() {
    console.log(this.name + " says woof!");
  }
};

dog.bark();
dog.name = "Max";
dog.bark();`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'obj-edit',
      title: 'Update a book',
      instructions: `<p>Change the <code>book</code> object:</p>
        <ol><li>Change <code>pages</code> to <code>250</code>.</li><li>Add a new property <code>author</code> with the value <code>"Sam"</code>.</li></ol>`,
      starter: `const book = { title: "JS Basics", pages: 100 };

// your code here
`,
      hint: 'book.pages = 250;  and  book.author = "Sam";',
      solution: `const book = { title: "JS Basics", pages: 100 };

book.pages = 250;
book.author = "Sam";`,
      tests: `
        test('pages is 250', () => assertEqual(book.pages, 250));
        test('author is "Sam"', () => assertEqual(book.author, 'Sam'));
        test('title is still "JS Basics"', () => assertEqual(book.title, 'JS Basics'));
      `
    },
    {
      id: 'obj-fullname',
      title: 'Full name',
      instructions: `<p>Finish <code>getFullName(person)</code>. The <code>person</code> object has <code>first</code> and <code>last</code> properties. Return the two joined with a space, like <code>"Ada Lovelace"</code>.</p>`,
      starter: `function getFullName(person) {

}`,
      hint: 'return person.first + " " + person.last;',
      solution: `function getFullName(person) {
  return person.first + " " + person.last;
}`,
      tests: `
        test('getFullName({ first: "Ada", last: "Lovelace" })', () =>
          assertEqual(getFullName({ first: 'Ada', last: 'Lovelace' }), 'Ada Lovelace'));
        test('getFullName({ first: "Sam", last: "Lee" })', () =>
          assertEqual(getFullName({ first: 'Sam', last: 'Lee' }), 'Sam Lee'));
      `
    },
    {
      id: 'obj-cart',
      title: 'Shopping cart total',
      instructions: `<p>Finish <code>cartTotal(cart)</code>. <code>cart</code> is an array of objects like <code>{ name: "pen", price: 2, qty: 3 }</code>. Return the total cost: the sum of <code>price * qty</code> for every item. An empty cart costs <code>0</code>.</p>`,
      starter: `function cartTotal(cart) {

}`,
      hint: 'Use a running total with for...of, or reduce: cart.reduce((sum, item) => sum + item.price * item.qty, 0)',
      solution: `function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}`,
      tests: `
        test('two items', () => assertEqual(cartTotal([{ name: 'pen', price: 2, qty: 3 }, { name: 'book', price: 5, qty: 1 }]), 11));
        test('one item', () => assertEqual(cartTotal([{ name: 'cup', price: 4, qty: 2 }]), 8));
        test('empty cart', () => assertEqual(cartTotal([]), 0));
      `
    },
    {
      id: 'obj-counter',
      title: 'Challenge: a counter with a method',
      instructions: `<p>Create an object called <code>counter</code> with:</p>
        <ul><li>a property <code>count</code> that starts at <code>0</code></li>
        <li>a method <code>increment()</code> that adds 1 to <code>this.count</code></li></ul>`,
      starter: `// Create the counter object
`,
      hint: 'const counter = { count: 0, increment() { this.count++; } };',
      solution: `const counter = {
  count: 0,
  increment() {
    this.count++;
  }
};`,
      tests: `
        test('counter starts at 0', () => assertEqual(counter.count, 0));
        test('increment is a function', () => assert(typeof counter.increment === 'function', 'Add a method called increment.'));
        test('increment() twice makes count 2', () => {
          counter.increment();
          counter.increment();
          assertEqual(counter.count, 2);
        });
      `
    }
  ],
  mistakes: [
    'Using a dot with a name that is in a variable: <code>obj.key</code> looks for a property literally called "key". Use <code>obj[key]</code>.',
    'Forgetting commas between properties, or adding a comma where it does not belong.',
    'Thinking <code>const</code> makes an object frozen. You can still change what is inside it.'
  ],
  recap: [
    'An object stores named values (properties). Read with <code>obj.name</code> or <code>obj["name"]</code>.',
    'You can add, change, and <code>delete</code> properties. Methods are functions stored in properties, and <code>this</code> is the object that owns them.',
    '<code>Object.keys</code>, <code>Object.values</code> and <code>Object.entries</code> let you loop over an object.'
  ],
  project: {
    id: 'objects-project',
    title: 'Project: Contact book',
    instructions: `<p>A contact book is an <b>array of objects</b> like <code>{ name: "Ada", phone: "555-1234" }</code>. Write four functions. They must <b>not change the original array</b>: return a new one when needed.</p>
      <ol>
        <li><code>addContact(book, name, phone)</code>: returns a new book with the new contact added at the end.</li>
        <li><code>findContact(book, name)</code>: returns the contact with that name (ignore upper/lower case), or <code>undefined</code> if there is none. <code>.toLowerCase()</code> helps, and so does <code>find</code>.</li>
        <li><code>searchNames(book, text)</code>: returns an array of the <b>names</b> that contain the text (ignore case).</li>
        <li><code>phoneList(book)</code>: returns an array of strings like <code>"Ada: 555-1234"</code>, sorted alphabetically by name.</li>
      </ol>`,
    starter: `function addContact(book, name, phone) {
  
}

function findContact(book, name) {
  
}

function searchNames(book, text) {
  
}

function phoneList(book) {
  
}`,
    hint: 'addContact: book.concat([{ name: name, phone: phone }]). phoneList: copy with slice(), sort with (a, b) => a.name.localeCompare(b.name), then map each contact to a text.',
    solution: `function addContact(book, name, phone) {
  return book.concat([{ name: name, phone: phone }]);
}

function findContact(book, name) {
  return book.find((c) => c.name.toLowerCase() === name.toLowerCase());
}

function searchNames(book, text) {
  return book
    .filter((c) => c.name.toLowerCase().includes(text.toLowerCase()))
    .map((c) => c.name);
}

function phoneList(book) {
  return book
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((c) => c.name + ": " + c.phone);
}`,
    tests: `
      const book = [{ name: 'Grace', phone: '555-0002' }, { name: 'Ada', phone: '555-0001' }, { name: 'Alan', phone: '555-0003' }];
      test('addContact adds a contact', () => assertEqual(addContact([], 'Ada', '555-0001'), [{ name: 'Ada', phone: '555-0001' }]));
      test('addContact does not change the original', () => { const b = []; addContact(b, 'Ada', '1'); assertEqual(b, []); });
      test('findContact finds by name', () => assertEqual(findContact(book, 'Ada'), { name: 'Ada', phone: '555-0001' }));
      test('findContact ignores case', () => assertEqual(findContact(book, 'gRaCe').phone, '555-0002'));
      test('findContact returns undefined when missing', () => assertEqual(findContact(book, 'Bob'), undefined));
      test('searchNames finds partial matches', () => assertEqual(searchNames(book, 'al'), ['Alan']));
      test('searchNames ignores case', () => assertEqual(searchNames(book, 'A'), ['Grace', 'Ada', 'Alan']));
      test('phoneList is sorted by name', () => assertEqual(phoneList(book), ['Ada: 555-0001', 'Alan: 555-0003', 'Grace: 555-0002']));
      test('phoneList does not change the original', () => { phoneList(book); assertEqual(book[0].name, 'Grace'); });
    `,
    stretch: [
      'Add <code>removeContact(book, name)</code>.',
      'Add an optional <code>email</code> property and a function that finds a contact by email.'
    ]
  },
  quiz: [
    {
      q: 'How do you read the <code>title</code> of an object called <code>book</code>?',
      options: ['book.title', 'book->title', 'book(title)', 'title.book'],
      answer: 0,
      explain: 'Use a dot: book.title (or book["title"]).'
    },
    {
      q: 'What happens here? <code>const user = { name: "A" }; user.name = "B";</code>',
      options: ['An error, because user is const', 'It works: name becomes "B"', 'It creates a second object', 'name becomes undefined'],
      answer: 1,
      explain: 'const stops you from replacing user itself, but you can change what is inside it.'
    },
    {
      q: 'What does <code>Object.keys({ a: 1, b: 2 })</code> return?',
      options: ['[1, 2]', '["a", "b"]', '"a b"', '{ a, b }'],
      answer: 1,
      explain: 'keys gives the names. Object.values would give [1, 2].'
    },
    {
      q: 'Inside a method, what does <code>this</code> refer to?',
      options: ['The object that owns the method', 'The browser window', 'The previous line', 'Nothing'],
      answer: 0,
      explain: 'In dog.bark(), this is dog.'
    }
  ]
});

window.LESSONS.push({
  id: 'classes',
  title: 'Classes',
  summary: 'Make blueprints for objects so you can create many similar objects quickly.',
  sections: [
    {
      heading: 'A class is a blueprint',
      html: `
        <p>Imagine you need 100 dog objects. Writing each by hand would be painful. A <b>class</b> is a <b>blueprint</b> (like a cookie cutter). You describe it once, then stamp out as many objects as you want with <code>new</code>.</p>
        <ul>
          <li><code>constructor</code> runs automatically when you use <code>new</code>. It sets up the new object.</li>
          <li><code>this</code> means "the object being created (or used) right now".</li>
          <li>Functions inside a class are <b>methods</b>.</li>
        </ul>`,
      examples: [
        {
          code: `class Dog {
  constructor(name) {
    this.name = name;
  }

  bark() {
    console.log(this.name + " says woof!");
  }
}

const rex = new Dog("Rex");
const fido = new Dog("Fido");

rex.bark();
fido.bark();`
        }
      ]
    },
    {
      heading: 'Objects that remember and change',
      html: `
        <p>Each object made from a class has its <b>own copy</b> of the data. Methods can read and change that data using <code>this</code>.</p>`,
      examples: [
        {
          code: `class Counter {
  constructor() {
    this.count = 0;
  }

  increment() {
    this.count++;
  }
}

const a = new Counter();
const b = new Counter();

a.increment();
a.increment();
b.increment();

console.log(a.count);   // 2
console.log(b.count);   // 1  (separate objects!)`
        }
      ]
    },
    {
      heading: 'Inheritance: extends and super',
      html: `
        <p>A class can <b>extend</b> another class. The new class (the child) gets everything from the parent, and can add or <b>override</b> things.</p>
        <p>If the child has its own <code>constructor</code>, it must call <code>super(...)</code> first. That runs the parent's constructor.</p>`,
      examples: [
        {
          code: `class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return this.name + " makes a sound.";
  }
}

class Cat extends Animal {
  speak() {
    return this.name + " says meow.";
  }
}

class Puppy extends Animal {
  constructor(name, age) {
    super(name);        // run Animal's constructor first
    this.age = age;
  }
}

console.log(new Animal("Thing").speak());
console.log(new Cat("Tom").speak());
console.log(new Puppy("Bo", 1));`
        }
      ]
    },
    {
      heading: 'A few extras: getters and static',
      html: `
        <ul>
          <li>A <b>getter</b> (<code>get</code>) looks like a property but runs code when you read it.</li>
          <li>A <b>static</b> method belongs to the class itself, not to each object.</li>
        </ul>`,
      examples: [
        {
          code: `class Circle {
  constructor(radius) {
    this.radius = radius;
  }
  get area() {
    return Math.round(Math.PI * this.radius ** 2);
  }
  static unit() {
    return "cm";
  }
}

const c = new Circle(2);
console.log(c.area);        // no brackets: it is a getter
console.log(Circle.unit()); // called on the class itself`
        }
      ],
      tip: 'Classes are the heart of object-oriented JavaScript. Next, Lesson 4.2 shows what happens behind them (prototypes), and later chapters cover async code, modern features, and the browser.'
    }
  ],
  exercises: [
    {
      id: 'class-dog',
      title: 'Build a Dog class',
      instructions: `<p>Create a class called <code>Dog</code>:</p>
        <ul><li>The constructor takes a <code>name</code> and saves it as <code>this.name</code>.</li>
        <li>A method <code>bark()</code> <b>returns</b> the text <code>NAME says woof!</code> (with the dog's name).</li></ul>`,
      starter: `// Write the Dog class below
`,
      hint: 'class Dog { constructor(name) { this.name = name; } bark() { return this.name + " says woof!"; } }',
      solution: `class Dog {
  constructor(name) {
    this.name = name;
  }

  bark() {
    return this.name + " says woof!";
  }
}`,
      tests: `
        test('new Dog("Rex").name is "Rex"', () => assertEqual(new Dog('Rex').name, 'Rex'));
        test('bark() returns "Rex says woof!"', () => assertEqual(new Dog('Rex').bark(), 'Rex says woof!'));
        test('bark() returns "Fido says woof!"', () => assertEqual(new Dog('Fido').bark(), 'Fido says woof!'));
      `
    },
    {
      id: 'class-bank',
      title: 'A bank account',
      instructions: `<p>Create a class called <code>BankAccount</code>:</p>
        <ul><li>It starts with <code>this.balance</code> equal to <code>0</code>.</li>
        <li><code>deposit(amount)</code> adds the amount to the balance.</li>
        <li><code>withdraw(amount)</code> takes money out <b>only if there is enough</b>, and returns <code>true</code>. If there is not enough money, it changes nothing and returns <code>false</code>.</li></ul>`,
      starter: `// Write the BankAccount class below
`,
      hint: 'In withdraw: if (amount <= this.balance) { this.balance -= amount; return true; } return false;',
      solution: `class BankAccount {
  constructor() {
    this.balance = 0;
  }

  deposit(amount) {
    this.balance += amount;
  }

  withdraw(amount) {
    if (amount <= this.balance) {
      this.balance -= amount;
      return true;
    }
    return false;
  }
}`,
      tests: `
        test('a new account has balance 0', () => assertEqual(new BankAccount().balance, 0));
        test('deposit(100) makes balance 100', () => {
          const acc = new BankAccount();
          acc.deposit(100);
          assertEqual(acc.balance, 100);
        });
        test('withdraw(30) works and returns true', () => {
          const acc = new BankAccount();
          acc.deposit(100);
          assertEqual(acc.withdraw(30), true);
          assertEqual(acc.balance, 70);
        });
        test('withdraw(500) fails, returns false, keeps the balance', () => {
          const acc = new BankAccount();
          acc.deposit(70);
          assertEqual(acc.withdraw(500), false);
          assertEqual(acc.balance, 70);
        });
      `
    },
    {
      id: 'class-cat',
      title: 'Extend a class',
      instructions: `<p>The <code>Animal</code> class is already written for you. Create a class <code>Cat</code> that <b>extends</b> <code>Animal</code> and <b>overrides</b> <code>speak()</code> so it returns <code>NAME says meow.</code></p>`,
      starter: `class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return this.name + " makes a sound.";
  }
}

// Write the Cat class below
`,
      hint: 'class Cat extends Animal { speak() { return this.name + " says meow."; } }',
      solution: `class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return this.name + " makes a sound.";
  }
}

class Cat extends Animal {
  speak() {
    return this.name + " says meow.";
  }
}`,
      tests: `
        test('new Cat("Tom").speak() is "Tom says meow."', () => assertEqual(new Cat('Tom').speak(), 'Tom says meow.'));
        test('a Cat is also an Animal', () => assert(new Cat('Tom') instanceof Animal, 'Write: class Cat extends Animal'));
        test('Animal still works', () => assertEqual(new Animal('Bob').speak(), 'Bob makes a sound.'));
      `
    },
    {
      id: 'class-rect',
      title: 'Challenge: a Rectangle',
      instructions: `<p>Create a class <code>Rectangle</code>:</p>
        <ul><li>The constructor takes <code>width</code> and <code>height</code>.</li>
        <li>A <b>getter</b> called <code>area</code> returns width times height.</li>
        <li>A method <code>perimeter()</code> returns the distance around: 2 times (width + height).</li></ul>`,
      starter: `// Write the Rectangle class below
`,
      hint: 'A getter is written like a method with the word get in front: get area() { return this.width * this.height; }',
      solution: `class Rectangle {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }

  get area() {
    return this.width * this.height;
  }

  perimeter() {
    return 2 * (this.width + this.height);
  }
}`,
      tests: `
        test('new Rectangle(3, 4).area is 12', () => assertEqual(new Rectangle(3, 4).area, 12));
        test('new Rectangle(5, 2).area is 10', () => assertEqual(new Rectangle(5, 2).area, 10));
        test('new Rectangle(3, 4).perimeter() is 14', () => assertEqual(new Rectangle(3, 4).perimeter(), 14));
      `
    }
  ],
  mistakes: [
    'Forgetting <code>new</code> when creating an object: <code>Dog("Rex")</code> is an error, <code>new Dog("Rex")</code> is right.',
    'Forgetting <code>this.</code> inside methods. <code>name</code> is a plain variable, <code>this.name</code> is the object\'s property.',
    'Not calling <code>super(...)</code> first in a child constructor.'
  ],
  recap: [
    'A class is a blueprint. <code>new ClassName(...)</code> builds an object from it.',
    '<code>constructor</code> sets up the object, and methods are the actions it can do. <code>this</code> is the current object.',
    '<code>extends</code> builds on another class. Call <code>super(...)</code> in a child constructor, and override methods to change behavior.'
  ],
  project: {
    id: 'classes-project',
    title: 'Project: Library system',
    instructions: `<p>Model a small library with two classes.</p>
      <p><b>Book</b>: the constructor takes <code>title</code> and <code>author</code>, and sets <code>this.available = true</code>.</p>
      <p><b>Library</b>: starts with an empty <code>this.books</code> array, and has these methods:</p>
      <ul>
        <li><code>addBook(book)</code>: adds a book.</li>
        <li><code>findBook(title)</code>: returns the book with that title, or <code>undefined</code>.</li>
        <li><code>checkOut(title)</code>: if the book exists and is available, mark it unavailable and return <code>true</code>. Otherwise return <code>false</code>.</li>
        <li><code>returnBook(title)</code>: mark the book available again. Return <code>true</code> if the book exists, otherwise <code>false</code>.</li>
        <li><code>availableTitles()</code>: returns an array of the titles that are available.</li>
      </ul>`,
    starter: `class Book {
  
}

class Library {
  
}`,
    hint: 'Library methods can call each other: checkOut can use this.findBook(title) to get the book first.',
    solution: `class Book {
  constructor(title, author) {
    this.title = title;
    this.author = author;
    this.available = true;
  }
}

class Library {
  constructor() {
    this.books = [];
  }

  addBook(book) {
    this.books.push(book);
  }

  findBook(title) {
    return this.books.find((b) => b.title === title);
  }

  checkOut(title) {
    const book = this.findBook(title);
    if (!book || !book.available) return false;
    book.available = false;
    return true;
  }

  returnBook(title) {
    const book = this.findBook(title);
    if (!book) return false;
    book.available = true;
    return true;
  }

  availableTitles() {
    return this.books.filter((b) => b.available).map((b) => b.title);
  }
}`,
    tests: `
      function makeLibrary() {
        const lib = new Library();
        lib.addBook(new Book('Dune', 'Frank Herbert'));
        lib.addBook(new Book('Emma', 'Jane Austen'));
        return lib;
      }
      test('a Book starts available', () => { const b = new Book('Dune', 'Frank Herbert'); assertEqual([b.title, b.author, b.available], ['Dune', 'Frank Herbert', true]); });
      test('a new Library has no books', () => assertEqual(new Library().books, []));
      test('findBook finds a book', () => assertEqual(makeLibrary().findBook('Emma').author, 'Jane Austen'));
      test('findBook returns undefined for a missing title', () => assertEqual(makeLibrary().findBook('Nope'), undefined));
      test('checkOut works once', () => { const l = makeLibrary(); assertEqual(l.checkOut('Dune'), true); assertEqual(l.checkOut('Dune'), false); });
      test('checkOut of a missing book is false', () => assertEqual(makeLibrary().checkOut('Nope'), false));
      test('availableTitles hides checked-out books', () => { const l = makeLibrary(); l.checkOut('Dune'); assertEqual(l.availableTitles(), ['Emma']); });
      test('returnBook makes a book available again', () => { const l = makeLibrary(); l.checkOut('Dune'); assertEqual(l.returnBook('Dune'), true); assertEqual(l.availableTitles(), ['Dune', 'Emma']); });
      test('returnBook of a missing book is false', () => assertEqual(makeLibrary().returnBook('Nope'), false));
    `,
    stretch: [
      'Add a <code>Member</code> class that remembers which books each member has borrowed, with a limit of 3 books.',
      'Add a <code>dueDate</code> to checked-out books.'
    ]
  },
  quiz: [
    {
      q: 'Which keyword creates a new object from a class?',
      options: ['make', 'new', 'create', 'class'],
      answer: 1,
      explain: 'const rex = new Dog("Rex");'
    },
    {
      q: 'What is the <code>constructor</code> for?',
      options: ['It runs automatically when you create an object, to set it up', 'It deletes the object', 'It makes methods private', 'It repeats code in a loop'],
      answer: 0,
      explain: 'The constructor is the setup step that runs once for each new object.'
    },
    {
      q: 'What does <code>class Cat extends Animal</code> mean?',
      options: ['Cat gets everything Animal has, and can add more', 'Cat deletes Animal', 'Animal copies Cat', 'Nothing special'],
      answer: 0,
      explain: 'extends creates a child class that inherits from the parent.'
    },
    {
      q: 'A child class has its own constructor. What must it call before using <code>this</code>?',
      options: ['super(...)', 'new(...)', 'parent(...)', 'init(...)'],
      answer: 0,
      explain: 'super(...) runs the parent constructor so the object is properly set up.'
    }
  ]
});

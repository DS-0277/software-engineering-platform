window.LESSONS.push({
  id: 'class-features',
  title: 'Advanced Class Features',
  summary: 'Private fields, getters and setters, static members, and mixing in extra abilities.',
  sections: [
    {
      heading: 'Private fields with #',
      html: `
        <p>A name that starts with <code>#</code> is <b>private</b>: only code inside the class can read or change it. This protects your object from being broken by accident. Outside code that tries to touch it gets a <code>SyntaxError</code>.</p>`,
      examples: [
        {
          code: `class BankAccount {
  #balance = 0;              // private field

  constructor(owner) {
    this.owner = owner;      // public field
  }

  deposit(amount) {
    if (amount <= 0) throw new Error("Deposit must be positive");
    this.#balance += amount;
    return this;
  }

  get balance() {            // read-only access
    return this.#balance;
  }
}

const acct = new BankAccount("Ada");
acct.deposit(50).deposit(25);
console.log(acct.balance);   // 75
console.log(acct.owner);     // "Ada"`
        }
      ],
      tip: 'Private fields are also great for helper methods: <code>#validate() { ... }</code> is a private method.'
    },
    {
      heading: 'Getters and setters',
      html: `
        <p>A <b>getter</b> (<code>get name()</code>) looks like a property but runs a function when you read it. A <b>setter</b> (<code>set name(v)</code>) runs when you assign to it. They are useful for calculated values and for checking input.</p>`,
      examples: [
        {
          code: `class Temperature {
  #celsius = 0;

  get celsius() { return this.#celsius; }
  set celsius(value) {
    if (typeof value !== "number") throw new TypeError("Number needed");
    this.#celsius = value;
  }

  get fahrenheit() {            // calculated, no setter: read-only
    return this.#celsius * 9 / 5 + 32;
  }
}

const t = new Temperature();
t.celsius = 100;
console.log(t.fahrenheit);   // 212`
        }
      ]
    },
    {
      heading: 'Static members',
      html: `
        <p><code>static</code> members belong to the <b>class itself</b>, not to its objects. You call them as <code>ClassName.thing</code>. They are used for helper functions, counters, and "factory" methods that create objects in a special way.</p>`,
      examples: [
        {
          code: `class User {
  static count = 0;

  constructor(name) {
    this.name = name;
    User.count++;
  }

  static fromString(text) {      // a factory method
    const [name] = text.split(":");
    return new User(name);
  }
}

new User("Ada");
const ben = User.fromString("Ben:admin");
console.log(User.count);   // 2
console.log(ben.name);     // "Ben"`
        }
      ]
    },
    {
      heading: 'Mixins: sharing abilities',
      html: `
        <p>A class can only <code>extends</code> <b>one</b> parent. To share abilities between unrelated classes, use a <b>mixin</b>: a function that takes a class and returns a bigger class. This is often better than long inheritance chains. A good motto: <b>"prefer composition over inheritance"</b> (build things from small parts instead of deep families).</p>`,
      examples: [
        {
          code: `const CanSwim = (Base) => class extends Base {
  swim() { return this.name + " swims"; }
};
const CanFly = (Base) => class extends Base {
  fly() { return this.name + " flies"; }
};

class Animal {
  constructor(name) { this.name = name; }
}

class Duck extends CanSwim(CanFly(Animal)) {}

const duck = new Duck("Donald");
console.log(duck.swim());
console.log(duck.fly());`
        }
      ]
    },
    {
      heading: 'Symbols and nice printing',
      html: `
        <p>A class can define <code>toString()</code> to control how it turns into text, and <code>toJSON()</code> to control how <code>JSON.stringify</code> sees it. <code>instanceof</code> checks the chain, and <code>Object.keys</code> shows only public fields.</p>`,
      examples: [
        {
          code: `class Point {
  #secret = "hidden";
  constructor(x, y) { this.x = x; this.y = y; }
  toString() { return "(" + this.x + ", " + this.y + ")"; }
  toJSON() { return { x: this.x, y: this.y, kind: "point" }; }
}

const p = new Point(3, 4);
console.log(String(p));              // "(3, 4)"
console.log("Point is " + p);        // uses toString
console.log(JSON.stringify(p));
console.log(Object.keys(p));         // ["x", "y"], no private field`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'cf-private',
      title: 'Private counter',
      instructions: `<p>Finish the class <code>Counter</code>. It keeps its number in a <b>private field</b> <code>#count</code> starting at 0. Methods: <code>increment()</code> adds 1, and a getter <code>value</code> returns the number. There must be no way to set it directly.</p>`,
      starter: `class Counter {

}`,
      hint: '#count = 0; increment() { this.#count++; } get value() { return this.#count; }',
      solution: `class Counter {
  #count = 0;

  increment() {
    this.#count++;
  }

  get value() {
    return this.#count;
  }
}`,
      tests: `
        test('starts at 0', () => assertEqual(new Counter().value, 0));
        test('increments', () => { const c = new Counter(); c.increment(); c.increment(); assertEqual(c.value, 2); });
        test('is not publicly writable', () => { const c = new Counter(); try { c.value = 99; } catch (e) {} assertEqual(c.value, 0); });
        test('uses a private field', () => assert(source.includes('#count'), 'Use a #count private field.'));
        test('no public count property', () => assertEqual('count' in new Counter(), false));
      `
    },
    {
      id: 'cf-getset',
      title: 'Getter and setter',
      instructions: `<p>Finish the class <code>Circle</code>. Its constructor takes a <code>radius</code>. Add a getter <code>area</code> (<code>Math.PI * r * r</code>, rounded to 2 decimals) and a getter and setter for <code>radius</code>. The setter must <b>throw an Error</b> if the new radius is less than 0.</p>`,
      starter: `class Circle {
  constructor(radius) {

  }
}`,
      hint: 'Store #radius privately. set radius(v) { if (v < 0) throw new Error("Radius cannot be negative"); this.#radius = v; } and get area() { return Math.round(Math.PI * this.#radius ** 2 * 100) / 100; }',
      solution: `class Circle {
  #radius;

  constructor(radius) {
    this.radius = radius;
  }

  get radius() {
    return this.#radius;
  }

  set radius(value) {
    if (value < 0) throw new Error("Radius cannot be negative");
    this.#radius = value;
  }

  get area() {
    return Math.round(Math.PI * this.#radius ** 2 * 100) / 100;
  }
}`,
      tests: `
        test('area of radius 1', () => assertEqual(new Circle(1).area, 3.14));
        test('area of radius 2', () => assertEqual(new Circle(2).area, 12.57));
        test('radius can be changed', () => { const c = new Circle(1); c.radius = 3; assertEqual(c.radius, 3); assertEqual(c.area, 28.27); });
        test('negative radius in the setter throws', () => assertThrows(() => { const c = new Circle(1); c.radius = -5; }));
        test('negative radius in the constructor throws', () => assertThrows(() => new Circle(-1)));
      `
    },
    {
      id: 'cf-static',
      title: 'Static factory',
      instructions: `<p>Finish <code>Color</code>. The constructor takes <code>r</code>, <code>g</code>, <code>b</code> numbers. Add the <b>static</b> method <code>Color.fromHex("#ff8000")</code> that returns a new Color (<code>255, 128, 0</code>), and the method <code>toHex()</code> that gives <code>"#ff8000"</code> back (lowercase, two digits per color). Tip: <code>parseInt("ff", 16)</code> is 255 and <code>(255).toString(16)</code> is <code>"ff"</code>.</p>`,
      starter: `class Color {
  constructor(r, g, b) {

  }
}`,
      hint: 'fromHex(hex): parseInt(hex.slice(1, 3), 16) for r, slice(3, 5) for g, slice(5, 7) for b. toHex: "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")',
      solution: `class Color {
  constructor(r, g, b) {
    this.r = r;
    this.g = g;
    this.b = b;
  }

  static fromHex(hex) {
    return new Color(
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16)
    );
  }

  toHex() {
    return "#" + [this.r, this.g, this.b].map((n) => n.toString(16).padStart(2, "0")).join("");
  }
}`,
      tests: `
        test('fromHex makes a Color', () => { const c = Color.fromHex('#ff8000'); assertEqual([c.r, c.g, c.b], [255, 128, 0]); assert(c instanceof Color, 'Return a Color'); });
        test('toHex', () => assertEqual(new Color(255, 128, 0).toHex(), '#ff8000'));
        test('toHex pads small numbers', () => assertEqual(new Color(0, 5, 10).toHex(), '#00050a'));
        test('round trip', () => assertEqual(Color.fromHex('#12ab9f').toHex(), '#12ab9f'));
        test('fromHex is static', () => assertEqual(typeof new Color(0, 0, 0).fromHex, 'undefined'));
      `
    },
    {
      id: 'cf-mixin',
      title: 'Write a mixin',
      instructions: `<p>Write the mixin <code>Serializable</code>. It is a function that takes a <code>Base</code> class and returns a new class extending it, with two methods: <code>toJSON()</code> (returns a copy of the object's own properties as a plain object) and <code>serialize()</code> (returns <code>JSON.stringify(this)</code>). Then <code>class Pet extends Serializable(Object)</code> style classes can use it.</p>`,
      starter: `const Serializable = (Base) => class extends Base {

};`,
      hint: 'toJSON() { return { ...this }; } and serialize() { return JSON.stringify(this); }',
      solution: `const Serializable = (Base) => class extends Base {
  toJSON() {
    return { ...this };
  }

  serialize() {
    return JSON.stringify(this);
  }
};`,
      tests: `
        class Pet extends Serializable(Object) { constructor(name) { super(); this.name = name; this.age = 3; } }
        class Car { constructor(brand) { this.brand = brand; } }
        class SerialCar extends Serializable(Car) {}
        test('serialize a Pet', () => assertEqual(new Pet('Rex').serialize(), '{"name":"Rex","age":3}'));
        test('works with a different base class', () => assertEqual(new SerialCar('Fiat').serialize(), '{"brand":"Fiat"}'));
        test('toJSON returns a plain copy', () => assertEqual(new Pet('Rex').toJSON(), { name: 'Rex', age: 3 }));
        test('the Base class is still used', () => assertEqual(new SerialCar('Fiat') instanceof Car, true));
      `
    }
  ],
  mistakes: [
    'Trying to read a private field from outside the class (<code>obj.#x</code>). That is a SyntaxError.',
    'Writing a getter that returns <code>this.name</code> for a property also called <code>name</code>: infinite loop. Store the value in a private field with another name.',
    'Calling a static method on an instance: <code>obj.fromString()</code> does not exist. Use <code>ClassName.fromString()</code>.'
  ],
  recap: [
    '<code>#name</code> makes a field or method <b>private</b> to the class.',
    '<code>get</code> and <code>set</code> run functions when reading or writing, good for calculated or checked values.',
    '<code>static</code> belongs to the class itself. A <b>mixin</b> is a function that adds abilities to a class, which helps you prefer composition over deep inheritance.'
  ],
  quiz: [
    {
      q: 'What does the <code>#</code> in <code>#balance</code> mean?',
      options: ['It is a comment', 'The field is private to the class', 'The field is a number', 'The field is constant'],
      answer: 1,
      explain: 'A # name is private. Only code inside the class body can use it.'
    },
    {
      q: 'How do you call a static method <code>make</code> of class <code>Thing</code>?',
      options: ['new Thing().make()', 'Thing.make()', 'Thing::make()', 'make(Thing)'],
      answer: 1,
      explain: 'Static methods are called on the class itself.'
    },
    {
      q: 'What does a getter do?',
      options: ['Runs code when you read the property', 'Runs code when you assign to it', 'Deletes the property', 'Makes the property private'],
      answer: 0,
      explain: 'A getter looks like a property, but runs a function each time it is read. A setter runs when it is assigned.'
    },
    {
      q: 'Why use a mixin?',
      options: ['A class can extend only one parent, and mixins add shared abilities', 'To make code slower', 'To make fields private', 'To avoid using new'],
      answer: 0,
      explain: 'Mixins let you add reusable behavior to any class without building a deep inheritance tree.'
    }
  ],
  project: {
    id: 'class-features-project',
    title: 'Project: Shopping cart',
    instructions: `<p>Build a safe, well-behaved shopping cart with modern class features.</p>
      <ul>
        <li><b>Product</b>: constructor takes <code>name</code> and <code>price</code> (price must be a number above 0, else throw <code>"Invalid price"</code>). Static <code>Product.fromString("Pen:2.5")</code> builds one. <code>toString()</code> returns <code>"Pen ($2.50)"</code>.</li>
        <li><b>Cart</b>: keeps its items in a <b>private</b> <code>#items</code> array of <code>{ product, qty }</code>.
          <ul>
            <li><code>add(product, qty = 1)</code>: if the product (by name) is already there, increase its qty; return <code>this</code>.</li>
            <li><code>remove(name)</code>: remove that product, return <code>this</code>.</li>
            <li>getter <code>count</code>: total number of items (sum of quantities).</li>
            <li>getter <code>total</code>: total price, rounded to 2 decimals.</li>
            <li><code>summary()</code>: array of lines like <code>"2 x Pen ($2.50)"</code>.</li>
          </ul></li>
      </ul>`,
    starter: `class Product {

}

class Cart {

}`,
    hint: 'In Cart, keep #items = []. add: const found = this.#items.find((i) => i.product.name === product.name); if (found) found.qty += qty; else this.#items.push({ product, qty }); return this;',
    solution: `class Product {
  constructor(name, price) {
    if (typeof price !== "number" || price <= 0) {
      throw new Error("Invalid price");
    }
    this.name = name;
    this.price = price;
  }

  static fromString(text) {
    const [name, price] = text.split(":");
    return new Product(name, Number(price));
  }

  toString() {
    return this.name + " ($" + this.price.toFixed(2) + ")";
  }
}

class Cart {
  #items = [];

  add(product, qty = 1) {
    const found = this.#items.find((i) => i.product.name === product.name);
    if (found) {
      found.qty += qty;
    } else {
      this.#items.push({ product, qty });
    }
    return this;
  }

  remove(name) {
    this.#items = this.#items.filter((i) => i.product.name !== name);
    return this;
  }

  get count() {
    return this.#items.reduce((sum, i) => sum + i.qty, 0);
  }

  get total() {
    const total = this.#items.reduce((sum, i) => sum + i.product.price * i.qty, 0);
    return Math.round(total * 100) / 100;
  }

  summary() {
    return this.#items.map((i) => i.qty + " x " + i.product);
  }
}`,
    tests: `
      const pen = new Product('Pen', 2.5);
      const book = new Product('Book', 12);
      test('Product toString', () => assertEqual(String(pen), 'Pen ($2.50)'));
      test('Product rejects a bad price', () => { assertThrows(() => new Product('X', 0), 'Invalid price'); assertThrows(() => new Product('X', '5'), 'Invalid price'); });
      test('Product.fromString', () => { const p = Product.fromString('Pen:2.5'); assertEqual([p.name, p.price], ['Pen', 2.5]); });
      test('empty cart', () => { const c = new Cart(); assertEqual([c.count, c.total, c.summary()], [0, 0, []]); });
      test('add and total', () => { const c = new Cart().add(pen, 2).add(book); assertEqual([c.count, c.total], [3, 17]); });
      test('adding the same product merges quantities', () => { const c = new Cart().add(pen).add(pen, 2); assertEqual(c.count, 3); assertEqual(c.summary(), ['3 x Pen ($2.50)']); });
      test('remove', () => { const c = new Cart().add(pen).add(book).remove('Pen'); assertEqual(c.summary(), ['1 x Book ($12.00)']); });
      test('the total is rounded', () => { const c = new Cart().add(new Product('Tiny', 0.1), 3); assertEqual(c.total, 0.3); });
      test('items are private', () => { const c = new Cart().add(pen); assertEqual(Object.keys(c), []); });
    `,
    stretch: [
      'Add a <code>discount(percent)</code> method that lowers the total without changing prices.',
      'Make the cart refuse quantities below 1.'
    ]
  }
});

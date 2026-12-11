window.LESSONS.push({
  id: 'oop-design',
  title: 'Object-Oriented Design',
  summary: 'The four pillars (encapsulation, abstraction, inheritance, polymorphism) and the SOLID principles in plain words, with refactoring examples you can run.',
  sections: [
    {
      heading: 'The four pillars',
      html: `
        <ul>
          <li><b>Encapsulation</b>: keep an object's data and the code that changes it together, and hide the details (private fields). Outsiders use methods, not raw data.</li>
          <li><b>Abstraction</b>: expose a simple interface and hide how it works. You call <code>cart.total()</code> without knowing about tax tables.</li>
          <li><b>Inheritance</b>: share behavior from a parent class (use it sparingly).</li>
          <li><b>Polymorphism</b>: different objects respond to the same method in their own way, so calling code does not need <code>if</code>s for each type.</li>
        </ul>`
    },
    {
      heading: 'Polymorphism replaces type checks',
      html: `
        <p>When you see a long <code>if</code> or <code>switch</code> on an object's type, try giving each type the same method instead. Adding a new type then means adding a class, not editing every switch in the program.</p>`,
      examples: [
        {
          caption: 'Before: a type switch that must change for every new shape.',
          code: `function area(shape) {
  switch (shape.kind) {
    case "circle": return Math.PI * shape.r ** 2;
    case "rect": return shape.w * shape.h;
  }
}
console.log(area({ kind: "rect", w: 2, h: 3 }));`
        },
        {
          caption: 'After: each shape knows its own area.',
          code: `class Circle { constructor(r) { this.r = r; } area() { return Math.PI * this.r ** 2; } }
class Rect { constructor(w, h) { this.w = w; this.h = h; } area() { return this.w * this.h; } }
class Triangle { constructor(b, h) { this.b = b; this.h = h; } area() { return this.b * this.h / 2; } }

const shapes = [new Circle(1), new Rect(2, 3), new Triangle(4, 5)];
const total = shapes.reduce((sum, s) => sum + s.area(), 0);   // no type checks needed
console.log(total.toFixed(2));`
        }
      ]
    },
    {
      heading: 'S and O: single responsibility, open/closed',
      html: `
        <p><b>SOLID</b> is a set of five design principles. The first two matter most day to day:</p>
        <ul>
          <li><b>Single responsibility</b>: a class (or function) should have one reason to change. A <code>Report</code> that calculates numbers, formats HTML <i>and</i> sends emails has three reasons; split it.</li>
          <li><b>Open/closed</b>: code should be <b>open for extension but closed for modification</b>. You add new behavior by adding new code (a new class, a new strategy), not by editing old, tested code. Polymorphism is the usual tool.</li>
        </ul>`,
      examples: [
        {
          code: `// Each part has one job
class InvoiceCalculator { total(items) { return items.reduce((s, i) => s + i.price * i.qty, 0); } }
class InvoiceFormatter { format(total) { return "Total due: $" + total.toFixed(2); } }

// New output formats are added as new classes (open for extension)
class JsonFormatter { format(total) { return JSON.stringify({ total }); } }

const items = [{ price: 4, qty: 2 }, { price: 1.5, qty: 3 }];
const total = new InvoiceCalculator().total(items);
for (const f of [new InvoiceFormatter(), new JsonFormatter()]) console.log(f.format(total));`
        }
      ]
    },
    {
      heading: 'L, I and D',
      html: `
        <ul>
          <li><b>Liskov substitution</b>: a child class must work anywhere its parent works. If <code>Square extends Rectangle</code> but breaks when you set width and height separately, it is not a true substitute.</li>
          <li><b>Interface segregation</b>: prefer several small interfaces over one huge one. Do not force a class to provide methods it does not need. (In JavaScript: keep the methods an object must have small and focused.)</li>
          <li><b>Dependency inversion</b>: depend on what something <i>does</i>, not on a concrete class. Pass collaborators in (dependency injection) instead of creating them inside.</li>
        </ul>`,
      examples: [
        {
          code: `// Dependency inversion: Notifier works with ANY sender that has send(to, text)
class Notifier {
  constructor(sender) { this.sender = sender; }
  welcome(user) { return this.sender.send(user.email, "Welcome, " + user.name + "!"); }
}
const emailSender = { send: (to, text) => "email to " + to + ": " + text };
const smsSender = { send: (to, text) => "sms to " + to + ": " + text };
const fakeSender = { sent: [], send(to, text) { this.sent.push(text); return "faked"; } };

const user = { name: "Ada", email: "ada@example.com" };
console.log(new Notifier(emailSender).welcome(user));
console.log(new Notifier(smsSender).welcome(user));
new Notifier(fakeSender).welcome(user);
console.log(fakeSender.sent);   // perfect for tests`
        }
      ]
    },
    {
      heading: 'Encapsulation in practice',
      html: `
        <p>Good encapsulation means an object protects its own rules (its <b>invariants</b>). A bank account should never have a negative balance, so nothing outside should be able to set the balance directly. Use private fields and methods that check the rules.</p>`,
      examples: [
        {
          code: `class Account {
  #balance = 0;
  deposit(amount) {
    if (!(amount > 0)) throw new RangeError("Deposit must be positive");
    this.#balance += amount;
  }
  withdraw(amount) {
    if (amount > this.#balance) throw new RangeError("Insufficient funds");
    this.#balance -= amount;
  }
  get balance() { return this.#balance; }
}
const acc = new Account();
acc.deposit(50);
acc.withdraw(20);
console.log(acc.balance);
try { acc.withdraw(100); } catch (e) { console.log(e.message); }`
        }
      ],
      tip: 'Principles are guides, not laws. Apply them when code starts to hurt (hard to change, hard to test), not before.'
    }
  ],
  exercises: [
    {
      id: 'ood-poly',
      title: 'Replace the switch',
      instructions: `<p>Create classes <code>Email</code>, <code>Sms</code> and <code>Push</code>, each with a <code>send(text)</code> method returning <code>"Email: " + text</code>, <code>"SMS: " + text</code> and <code>"Push: " + text</code>. Then write <code>broadcast(channels, text)</code> that returns an array with the result of calling <code>send</code> on each channel. Do not use if or switch.</p>`,
      starter: `class Email {}
class Sms {}
class Push {}

function broadcast(channels, text) {

}`,
      hint: 'class Email { send(text) { return "Email: " + text; } } ... and return channels.map((c) => c.send(text));',
      solution: `class Email { send(text) { return "Email: " + text; } }
class Sms { send(text) { return "SMS: " + text; } }
class Push { send(text) { return "Push: " + text; } }

function broadcast(channels, text) {
  return channels.map((c) => c.send(text));
}`,
      tests: `
        test('broadcast to all', () => assertEqual(broadcast([new Email(), new Sms(), new Push()], 'hi'), ['Email: hi', 'SMS: hi', 'Push: hi']));
        test('no type checks', () => assert(!/\\bswitch\\b|\\bif\\b|instanceof/.test(source), 'Let each class handle send() itself.'));
      `
    },
    {
      id: 'ood-invariant',
      title: 'Protect the rules',
      instructions: `<p>Write a class <code>Thermostat</code> with a private <code>#target</code> (start at 20). Provide a getter <code>target</code> and a method <code>setTarget(t)</code> that throws a <code>RangeError</code> unless <code>t</code> is between 10 and 30 (inclusive).</p>`,
      starter: `class Thermostat {

}`,
      hint: '#target = 20; get target() { return this.#target; } setTarget(t) { if (t < 10 || t > 30) throw new RangeError("Out of range"); this.#target = t; }',
      solution: `class Thermostat {
  #target = 20;
  get target() { return this.#target; }
  setTarget(t) {
    if (!(t >= 10 && t <= 30)) throw new RangeError("Target must be between 10 and 30");
    this.#target = t;
  }
}`,
      tests: `
        test('starts at 20', () => assertEqual(new Thermostat().target, 20));
        test('accepts valid values', () => { const t = new Thermostat(); t.setTarget(30); assertEqual(t.target, 30); });
        test('rejects bad values', () => { const t = new Thermostat(); assertThrows(() => t.setTarget(5)); assertThrows(() => t.setTarget(31)); assertEqual(t.target, 20); });
        test('throws a RangeError', () => { const err = assertThrows(() => new Thermostat().setTarget(99)); assertEqual(err instanceof RangeError, true); });
        test('target can not be set directly', () => { const t = new Thermostat(); try { t.target = 99; } catch (e) {} assertEqual(t.target, 20); });
      `
    }
  ],
  mistakes: [
    'Classes that do everything ("god objects"). Split by responsibility.',
    'Long <code>switch</code> statements on a type field spread across the codebase.',
    'Child classes that break the parent\'s promises (Liskov violations).',
    'Exposing internal data so outside code can break the object\'s rules.'
  ],
  recap: [
    'Encapsulation, abstraction, inheritance and polymorphism are the four pillars of OOP.',
    'Polymorphism lets you replace type switches with one method per type.',
    'SOLID: single responsibility, open/closed, Liskov substitution, interface segregation, dependency inversion.',
    'Protect invariants with private fields and checking methods.'
  ],
  project: {
    id: 'ood-project',
    title: 'Project: Refactor a payment processor',
    instructions: `<p>Design a small payment system using the principles in this lesson:</p>
      <ul>
        <li>Payment method classes <code>Card</code>, <code>PayPal</code> and <code>GiftCard</code>, each with <code>fee(amount)</code>: Card charges 2% of the amount, PayPal 3% plus 0.30, GiftCard charges nothing.</li>
        <li><code>GiftCard</code> is created with a balance (<code>new GiftCard(50)</code>) and also has <code>canPay(amount)</code> (true if the balance covers it). The other two always can pay: give them a <code>canPay</code> that returns true.</li>
        <li>A <code>Checkout</code> class whose constructor takes a <code>method</code> (dependency injection). <code>pay(amount)</code> returns the total charged (amount + fee, rounded to cents) or throws an <code>Error("Payment declined")</code> when the method can not pay.</li>
      </ul>`,
    starter: `class Card {}
class PayPal {}
class GiftCard {}

class Checkout {

}`,
    hint: 'Round with Math.round(x * 100) / 100. Checkout.pay: if (!this.method.canPay(amount)) throw new Error("Payment declined"); return round(amount + this.method.fee(amount));',
    solution: `class Card {
  fee(amount) { return amount * 0.02; }
  canPay() { return true; }
}
class PayPal {
  fee(amount) { return amount * 0.03 + 0.3; }
  canPay() { return true; }
}
class GiftCard {
  #balance;
  constructor(balance) { this.#balance = balance; }
  fee() { return 0; }
  canPay(amount) { return amount <= this.#balance; }
}

class Checkout {
  constructor(method) { this.method = method; }
  pay(amount) {
    if (!this.method.canPay(amount)) throw new Error("Payment declined");
    return Math.round((amount + this.method.fee(amount)) * 100) / 100;
  }
}`,
    tests: `
      test('card', () => assertEqual(new Checkout(new Card()).pay(100), 102));
      test('paypal', () => assertEqual(new Checkout(new PayPal()).pay(10), 10.6));
      test('gift card with enough balance', () => assertEqual(new Checkout(new GiftCard(50)).pay(40), 40));
      test('gift card declined', () => assertThrows(() => new Checkout(new GiftCard(5)).pay(40), 'Payment declined'));
      test('works with any method object', () => assertEqual(new Checkout({ fee: () => 1, canPay: () => true }).pay(5), 6));
    `,
    stretch: ['Add a <code>SplitPayment</code> method made of two other methods (composition!).']
  },
  quiz: [
    { q: 'Which pillar lets different objects respond to the same method differently?', options: ['Encapsulation', 'Abstraction', 'Inheritance', 'Polymorphism'], answer: 3, explain: 'Poly = many, morph = forms.' },
    { q: 'What does the single responsibility principle say?', options: ['Use one class per file', 'A class should have one reason to change', 'Only one object per class', 'Use one method per class'], answer: 1, explain: 'One job, one reason to change.' },
    { q: 'Open/closed means:', options: ['Classes must be public', 'Add new behavior by adding code, not editing old code', 'Files can be opened once', 'Fields are private'], answer: 1, explain: 'Open for extension, closed for modification.' },
    { q: 'Passing a sender into a Notifier\'s constructor is an example of:', options: ['Inheritance', 'Dependency inversion / injection', 'Hoisting', 'Recursion'], answer: 1, explain: 'Depend on behavior, not a concrete class.' }
  ]
});

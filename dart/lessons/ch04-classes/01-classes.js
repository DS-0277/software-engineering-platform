window.LESSONS.push({
  id: 'classes',
  title: 'Classes and Fields',
  summary: 'Bundle data with the functions that belong to it, and make as many objects as you need.',
  sections: [
    {
      heading: 'A plan and its objects',
      html: `
        <p>A <b>class</b> is a plan. It says which data belongs together and what can be done with it. An <b>object</b> is one thing made from that plan. From one plan you can build as many as you like, and each has its own data.</p>
        <p>The variables inside are called <b>fields</b>, the functions <b>methods</b>.</p>`,
      examples: [
        { code: dt`
class Coach {
  int number;
  int seats;
  Coach(this.number, this.seats);

  int freeFor(int people) => seats - people;
}

void main() {
  final a = Coach(1, 60);        // no "new" needed
  final b = Coach(2, 24);
  print(a.freeFor(50));
  print(b.freeFor(50));
}` }
      ]
    },
    {
      heading: 'The constructor fills the fields',
      html: `
        <p>The line <code>Coach(this.number, this.seats);</code> is the <b>constructor</b>. <code>this.number</code> as a parameter means: put this value straight into the field <code>number</code>. There is no body, because there is nothing left to do.</p>
        <p>Fields may be <code>final</code>. If you can make them all final, do it: an object that never changes cannot surprise anybody.</p>`,
      examples: [
        { caption: 'Every field that cannot be null needs a value:', expectError: true, code: dt`
class Coach {
  int number;
  int seats;
  Coach(this.number);
}

void main() {
  print(Coach(1).seats);
}` }
      ]
    },
    {
      heading: 'Methods and this',
      html: `
        <p>A method can use the fields directly by name. You only need <code>this.</code> when a parameter or a local variable has the same name.</p>`,
      examples: [
        { code: dt`
class Tank {
  double litres;
  Tank(this.litres);

  void use(double amount) {
    if (amount > litres) throw StateError('only $litres left');
    litres -= amount;
  }

  bool holds(double litres) => this.litres >= litres;
}

void main() {
  final tank = Tank(100);
  tank.use(30);
  print(tank.litres);
  print(tank.holds(80));
}` }
      ]
    },
    {
      heading: 'Names point at objects',
      html: `
        <p>A variable does not contain the object. It points at it. If two names point at the same object, both see every change. Give an object to a function, and the function works on yours, not on a copy.</p>`,
      examples: [
        { code: dt`
class Coach {
  int seats;
  Coach(this.seats);
}

void removeSeat(Coach c) => c.seats--;

void main() {
  final a = Coach(60);
  final b = a;                 // the same coach under a second name
  removeSeat(b);
  print(a.seats);
}` }
      ]
    },
    {
      heading: 'What print shows',
      html: `
        <p>If you print an object, Dart calls its <code>toString</code> method. Without one of your own, you get <code>Instance of 'Coach'</code>, which helps nobody. Write one while you develop. It is one line and pays off with every <code>print</code>.</p>`,
      examples: [
        { code: dt`
class Coach {
  final int number;
  Coach(this.number);

  @override
  String toString() => 'Coach $number';
}

void main() {
  print(Coach(4));
  print([Coach(1), Coach(2)]);
}` }
      ],
      tip: '<code>@override</code> says: I am replacing a method that already exists. If you misspell the name, the analyzer tells you.'
    }
  ],
  exercises: [
    {
      id: 'cl-door',
      title: 'A door',
      instructions: `<p>Complete the class <code>Door</code>. It starts closed. <code>open()</code> opens it, <code>close()</code> closes it. <code>passages</code> counts how often it was opened. Opening an open door does not count.</p>`,
      starter: dt`
class Door {
}

void main() {
  final d = Door();
  d.open();
  d.close();
  d.open();
  print('\${d.isOpen}, \${d.passages}');
}`,
      hint: 'Two fields with start values: bool isOpen = false; int passages = 0; In open(): if (isOpen) return;',
      solution: dt`
class Door {
  bool isOpen = false;
  int passages = 0;

  void open() {
    if (isOpen) return;
    isOpen = true;
    passages++;
  }

  void close() => isOpen = false;
}

void main() {
  final d = Door();
  d.open();
  d.close();
  d.open();
  print('\${d.isOpen}, \${d.passages}');
}`,
      tests: dt`
test('starts closed', () { final d = Door(); expect(d.isOpen, false); expect(d.passages, 0); });
test('opens and closes', () { final d = Door(); d.open(); expect(d.isOpen, true); d.close(); expect(d.isOpen, false); });
test('counts real openings only', () { final d = Door()..open()..open()..close()..open(); expect(d.passages, 2); });`
    },
    {
      id: 'cl-suitcase',
      title: 'A suitcase with a limit',
      instructions: `<p>Write a class <code>Suitcase</code> with a <code>limit</code> in kilos (given to the constructor) and an empty list <code>things</code> at the start. <code>add(name, kilos)</code> returns <code>true</code> and packs the name if the total weight stays within the limit. Otherwise it returns <code>false</code> and changes nothing. <code>print</code> should show <code>Suitcase: 5 of 20 kg</code>.</p>`,
      starter: dt`
class Suitcase {
}

void main() {
  final s = Suitcase(20);
  print(s.add('books', 15));
  print(s.add('skis', 8));
  print(s);
}`,
      hint: 'You need a field for the weight so far. if (weight + kilos > limit) return false;',
      solution: dt`
class Suitcase {
  final int limit;
  int weight = 0;
  final List<String> things = [];
  Suitcase(this.limit);

  bool add(String name, int kilos) {
    if (weight + kilos > limit) return false;
    weight += kilos;
    things.add(name);
    return true;
  }

  @override
  String toString() => 'Suitcase: $weight of $limit kg';
}

void main() {
  final s = Suitcase(20);
  print(s.add('books', 15));
  print(s.add('skis', 8));
  print(s);
}`,
      tests: dt`
test('packs what fits', () { final s = Suitcase(20); expect(s.add('books', 15), true); expect(s.add('shoes', 5), true); expect(s.things, ['books', 'shoes']); });
test('refuses the rest', () { final s = Suitcase(20); s.add('books', 15); expect(s.add('skis', 8), false); expect(s.things, ['books']); expect('$s', 'Suitcase: 15 of 20 kg'); });
test('two suitcases do not share', () { final a = Suitcase(5), b = Suitcase(5); a.add('x', 5); expect(b.things.length, 0); });`
    }
  ],
  quiz: [
    { q: 'What is the difference between a class and an object?', options: ['None', 'The class is the plan, an object is one thing built from it', 'A class has methods, an object has fields', 'An object is faster'], answer: 1, explain: 'One class, as many objects as you like.' },
    { q: 'What does <code>Coach(this.number);</code> do?', options: ['It compares two numbers', 'It is a constructor that stores its argument in the field <code>number</code>', 'It creates a copy', 'It makes <code>number</code> private'], answer: 1, explain: '<code>this.</code> in front of a parameter saves you a line in the body.' },
    { q: '<code>final b = a; b.seats = 0;</code> What is <code>a.seats</code>?', options: ['Unchanged', '0, because both names point at the same object', '<code>null</code>', 'An error, <code>b</code> is final'], answer: 1, explain: '<code>final</code> fixes the name <code>b</code>, not the coach.' },
    { q: 'Printing an object shows <code>Instance of \'Coach\'</code>. What is missing?', options: ['A field', 'A constructor', 'A <code>toString</code> of your own', '<code>print</code> cannot show objects'], answer: 2, explain: 'One line, and every print becomes useful.' }
  ]
});

window.LESSONS.push({
  id: 'getters-setters',
  title: 'Getters, Setters and Private Fields',
  summary: 'Values that are worked out when you ask, and doors with a guard.',
  sections: [
    {
      heading: 'A getter looks like a field',
      html: `
        <p>A <b>getter</b> is a method that is used like a field: no parentheses. Its value is worked out each time you ask. Use one for everything that follows from other fields. Then it can never be out of date.</p>`,
      examples: [
        { code: dt`
class Coach {
  final int seats;
  int taken = 0;
  Coach(this.seats);

  int get free => seats - taken;
  bool get isFull => free == 0;
}

void main() {
  final c = Coach(60)..taken = 58;
  print(c.free);
  c.taken = 60;
  print(c.isFull);
}` }
      ]
    },
    {
      heading: 'A setter can say no',
      html: `
        <p>A <b>setter</b> runs when somebody assigns a value. It is the place for a check. From outside it still looks like a plain assignment.</p>`,
      examples: [
        { expectError: true, code: dt`
class Thermostat {
  double _celsius = 20;

  double get celsius => _celsius;
  set celsius(double value) {
    if (value < 5 || value > 30) throw RangeError.range(value, 5, 30, 'celsius');
    _celsius = value;
  }
}

void main() {
  final t = Thermostat();
  t.celsius = 22;
  print(t.celsius);
  t.celsius = 80;
}` }
      ]
    },
    {
      heading: 'Readable, but not writable',
      html: `
        <p>Very often everybody should see a value, but only the object itself may change it. Make the field private with an underscore and offer a getter without a setter.</p>`,
      examples: [
        { code: dt`
class Counter {
  int _count = 0;
  int get count => _count;
  void push() => _count++;
}

void main() {
  final c = Counter()..push()..push();
  print(c.count);
}` }
      ]
    },
    {
      heading: 'Lists need more care',
      html: `
        <p>A getter that returns a private list hands out the list itself. Anybody could add to it. Give back a view that cannot be changed, or a copy.</p>`,
      examples: [
        { code: dt`
class Playlist {
  final _songs = <String>[];
  List<String> get songs => List.unmodifiable(_songs);
  void add(String s) => _songs.add(s);
}

void main() {
  final p = Playlist()..add('Take the A Train');
  try {
    p.songs.add('Something else');
  } on UnsupportedError {
    print('hands off');
  }
  print(p.songs);
}` }
      ]
    },
    {
      heading: 'Do not write them by habit',
      html: `
        <p>In Java people write a getter and a setter for every field, just in case. In Dart that is pointless: a public field can become a getter and setter later, and no caller has to change a thing. Start with a field. Change it when there is a reason.</p>`,
      tip: 'A getter should be quick and change nothing. If it reads a file or takes long, make it a method with a verb in its name, such as <code>loadTimetable()</code>.'
    }
  ],
  exercises: [
    {
      id: 'gs-rect',
      title: 'A rectangle that knows itself',
      instructions: `<p>Give <code>Rect</code> the getters <code>area</code> and <code>isSquare</code>, and a setter <code>side</code> that sets width and height at the same time.</p>`,
      starter: dt`
class Rect {
  double width, height;
  Rect(this.width, this.height);
}

void main() {
  final r = Rect(3, 4);
  print(r.width);
}`,
      hint: 'set side(double value) { width = value; height = value; }',
      solution: dt`
class Rect {
  double width, height;
  Rect(this.width, this.height);

  double get area => width * height;
  bool get isSquare => width == height;
  set side(double value) {
    width = value;
    height = value;
  }
}

void main() {
  final r = Rect(3, 4);
  print(r.area);
  r.side = 5;
  print(r.isSquare);
}`,
      tests: dt`
test('area', () { final r = Rect(3, 4); expect(r.area, 12); r.width = 5; expect(r.area, 20); });
test('square', () { final r = Rect(3, 4); expect(r.isSquare, false); r.side = 5; expect([r.isSquare, r.area], [true, 25]); });`
    },
    {
      id: 'gs-account',
      title: 'A guarded account',
      instructions: `<p>Write <code>Account</code>. <code>balance</code> can be read, but not set from outside. <code>deposit(amount)</code> and <code>withdraw(amount)</code> change it. Amounts of 0 or less throw an <code>ArgumentError</code>. Withdrawing more than there is throws a <code>StateError</code>. <code>history</code> gives a list of all changes, such as <code>[50, -20]</code>, which outsiders cannot change.</p>`,
      starter: dt`
class Account {
  int balance = 0;
}

void main() {
  final a = Account();
  a.balance = 1000000;
  print(a.balance);
}`,
      hint: 'Keep only _history, a list of numbers. The balance is their sum: _history.fold(0, (a, b) => a + b)',
      solution: dt`
class Account {
  final _history = <int>[];
  int get balance => _history.fold(0, (a, b) => a + b);
  List<int> get history => List.unmodifiable(_history);

  void deposit(int amount) {
    if (amount <= 0) throw ArgumentError('amount must be positive');
    _history.add(amount);
  }

  void withdraw(int amount) {
    if (amount <= 0) throw ArgumentError('amount must be positive');
    if (amount > balance) throw StateError('only $balance left');
    _history.add(-amount);
  }
}

void main() {
  final a = Account()
    ..deposit(50)
    ..withdraw(20);
  print('\${a.balance} \${a.history}');
}`,
      tests: dt`
test('in and out', () { final a = Account()..deposit(50)..withdraw(20); expect(a.balance, 30); expect(a.history, [50, -20]); });
test('odd amounts', () { expectThrows<ArgumentError>(() => Account().deposit(0)); expectThrows<ArgumentError>(() => Account().withdraw(-5)); });
test('not more than there is', () { final a = Account()..deposit(10); expectThrows<StateError>(() => a.withdraw(11)); expect(a.balance, 10); });
test('the history is safe', () { final a = Account()..deposit(10); expectThrows<UnsupportedError>(() => a.history.add(99)); expect(a.balance, 10); });
test('no setter for balance', () { avoids(r'int balance = |set balance', 'balance should only be readable.'); });`
    }
  ],
  quiz: [
    { q: 'When is the value of a getter worked out?', options: ['When the object is created', 'Every time somebody reads it', 'Once, at the first reading', 'When a field changes'], answer: 1, explain: 'For "once", use <code>late final</code>.' },
    { q: 'How do you make a value readable but not writable from outside?', options: ['<code>final</code> in front of the getter', 'A private field and a getter without a setter', '<code>static</code>', 'It is not possible'], answer: 1, explain: 'Assigning to it is then a compile error.' },
    { q: 'Why does Dart not need getters and setters for every field?', options: ['Fields are always private', 'A field can become a getter later without any change for the callers', 'Setters are slow', 'They are written automatically'], answer: 1, explain: '<code>obj.x</code> looks the same in both cases.' },
    { q: 'A getter returns the private list <code>_songs</code> itself. What is the danger?', options: ['None', 'It is slow', 'Outsiders can change the list behind the object\'s back', 'The list could be empty'], answer: 2, explain: 'Return a copy or an unmodifiable list.' }
  ]
});

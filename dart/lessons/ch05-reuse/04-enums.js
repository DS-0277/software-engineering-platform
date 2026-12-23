window.LESSONS.push({
  id: 'enums',
  title: 'Enhanced Enums',
  summary: 'A fixed set of values that can carry data and methods of their own.',
  sections: [
    {
      heading: 'A closed list',
      html: `
        <p>An <b>enum</b> lists all possible values of something: the weekdays, the states of a door. There can be no others, so typing mistakes are impossible, and a <code>switch</code> can check whether you have thought of all of them.</p>
        <p>Every value knows its <code>name</code> and its <code>index</code>. <code>values</code> is the list of all.</p>`,
      examples: [
        { code: dt`
enum Signal { stop, slow, go }

void main() {
  final s = Signal.slow;
  print(s);
  print(s.name);
  print(s.index);
  print(Signal.values.length);
}` }
      ]
    },
    {
      heading: 'Values with data',
      html: `
        <p>An enum can have fields, a constructor and methods, much like a class. Each value brings its own data, in parentheses. All fields are <code>final</code> and the constructor is <code>const</code>: the values are made when compiling.</p>`,
      examples: [
        { code: dt`
enum Signal {
  stop(0, 'red'),
  slow(40, 'yellow'),
  go(160, 'green');

  final int maxSpeed;
  final String colour;
  const Signal(this.maxSpeed, this.colour);

  bool get isMoving => maxSpeed > 0;
}

void main() {
  for (final s in Signal.values) {
    print('\${s.colour}: \${s.maxSpeed} km/h, moving: \${s.isMoving}');
  }
}` }
      ]
    },
    {
      heading: 'Every value covered',
      html: `
        <p>A <code>switch</code> over an enum must handle every value. Add one to the enum next year, and the compiler shows you each place where you have to think again. So do not write a catch-all case unless you really mean "all others, also future ones".</p>`,
      examples: [
        { expectError: true, code: dt`
enum Signal { stop, slow, go }

String advice(Signal s) => switch (s) {
  Signal.stop => 'wait',
  Signal.go => 'drive',
};

void main() {
  print(advice(Signal.go));
}` }
      ]
    },
    {
      heading: 'From text to value',
      html: `
        <p><code>values.byName('go')</code> finds a value by its name and throws if there is none. For input from outside, <code>asNameMap()</code> is kinder: it gives a map, and an unknown key gives <code>null</code>.</p>`,
      examples: [
        { code: dt`
enum Signal { stop, slow, go }

void main() {
  print(Signal.values.byName('go').index);
  print(Signal.values.asNameMap()['fly'] ?? Signal.stop);
}` }
      ]
    },
    {
      heading: 'Mixins, interfaces and equality',
      html: `
        <p>An enum can use mixins and implement interfaces, but it cannot extend anything. Each value exists exactly once, so <code>==</code> just works, in sets and as map keys too.</p>`,
      examples: [
        { code: dt`
enum Size implements Comparable<Size> {
  small(20), large(60), medium(40);

  final int kilos;
  const Size(this.kilos);

  @override
  int compareTo(Size other) => kilos.compareTo(other.kilos);
}

void main() {
  print(Size.values.toList()..sort());
  print({Size.small: 'cabin', Size.large: 'hold'}[Size.large]);
}` }
      ],
      tip: 'Whenever you compare with a fixed set of strings (<code>if (state == \'open\')</code>), an enum is better. One wrong letter in a string is a bug, one in an enum is a compile error.'
    }
  ],
  exercises: [
    {
      id: 'en-class',
      title: 'Travel classes',
      instructions: `<p>Write an enum <code>TravelClass</code> with <code>economy</code> (factor 1.0, <code>'2nd class'</code>), <code>comfort</code> (1.5, <code>'2nd class plus'</code>) and <code>first</code> (2.0, <code>'1st class'</code>). Fields: <code>factor</code> and <code>label</code>. The method <code>price(int base)</code> multiplies and rounds to whole euros.</p>`,
      starter: dt`
enum TravelClass { economy, comfort, first }

void main() {
  print(TravelClass.values);
}`,
      hint: 'After the last value comes a semicolon, then the fields and const TravelClass(this.factor, this.label);',
      solution: dt`
enum TravelClass {
  economy(1.0, '2nd class'),
  comfort(1.5, '2nd class plus'),
  first(2.0, '1st class');

  final double factor;
  final String label;
  const TravelClass(this.factor, this.label);

  int price(int base) => (base * factor).round();
}

void main() {
  print(TravelClass.first.price(40));
}`,
      tests: dt`
test('prices', () { expect([for (final c in TravelClass.values) c.price(41)], [41, 62, 82]); });
test('labels', () { expect(TravelClass.comfort.label, '2nd class plus'); });`
    },
    {
      id: 'en-door',
      title: 'What comes next?',
      instructions: `<p>A train door goes through <code>closed</code>, <code>opening</code>, <code>open</code>, <code>closing</code> and then <code>closed</code> again. Add a getter <code>next</code> and a static method <code>parse(String text)</code>, which ignores capitals and gives <code>closed</code> for unknown text.</p>`,
      starter: dt`
enum Door { closed, opening, open, closing }

void main() {
  print(Door.values);
}`,
      hint: 'Door.values[(index + 1) % Door.values.length] and Door.values.asNameMap()[text.toLowerCase()] ?? Door.closed',
      solution: dt`
enum Door {
  closed, opening, open, closing;

  Door get next => values[(index + 1) % values.length];

  static Door parse(String text) =>
      values.asNameMap()[text.toLowerCase()] ?? closed;
}

void main() {
  print(Door.closing.next);
}`,
      tests: dt`
test('next', () { expect(Door.closed.next, Door.opening); expect(Door.closing.next, Door.closed); });
test('parse', () { expect(Door.parse('OPEN'), Door.open); expect(Door.parse('stuck'), Door.closed); });`
    }
  ],
  quiz: [
    { q: 'What can an enum value not do?', options: ['Have fields', 'Have methods', 'Be created while the program runs', 'Be a key in a map'], answer: 2, explain: 'The list of values is closed when the program is compiled.' },
    { q: 'A <code>switch</code> over an enum forgets a value. What happens?', options: ['That value gives <code>null</code>', 'A compile error names the missing one', 'The first case is used', 'Nothing'], answer: 1, explain: 'That is the main reason to use enums.' },
    { q: '<code>Signal.values.byName(\'fly\')</code> and there is no such value. What happens?', options: ['<code>null</code>', 'It throws an <code>ArgumentError</code>', 'The first value', 'A new value is created'], answer: 1, explain: 'With <code>asNameMap()[\'fly\']</code> you get null instead.' },
    { q: 'What must the constructor of an enum be?', options: ['Private', '<code>factory</code>', '<code>const</code>', 'Named'], answer: 2, explain: 'The values are constants.' }
  ]
});

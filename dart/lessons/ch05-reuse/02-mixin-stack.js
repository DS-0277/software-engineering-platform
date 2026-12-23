window.LESSONS.push({
  id: 'mixin-stack',
  title: 'How Mixins Stack',
  summary: 'What happens when two mixins have the same method, and how super walks down the stack.',
  sections: [
    {
      heading: 'The last one wins',
      html: `
        <p>If several mixins have a method with the same name, the <b>last</b> one after <code>with</code> counts. Picture them as layers that are put on from left to right. A call comes from above and meets the top layer first. What the class itself says lies on top of everything.</p>`,
      examples: [
        { code: dt`
class Coach {
  String colour() => 'grey';
}
mixin Red {
  String colour() => 'red';
}
mixin Blue {
  String colour() => 'blue';
}

class A extends Coach with Red, Blue {}
class B extends Coach with Blue, Red {}

void main() {
  print(A().colour());
  print(B().colour());
}` }
      ]
    },
    {
      heading: 'super goes one layer down',
      html: `
        <p>In a mixin with <code>on Coach</code>, <code>super.price()</code> does not mean "the parent class". It means: the <b>next layer below me</b>. Which one that is, is only decided where the class is put together. So every layer can add something.</p>`,
      examples: [
        { code: dt`
class Ticket {
  int price() => 100;
}
mixin Discount on Ticket {
  @override
  int price() => super.price() ~/ 2;
}
mixin Fee on Ticket {
  @override
  int price() => super.price() + 10;
}

class A extends Ticket with Discount, Fee {}
class B extends Ticket with Fee, Discount {}

void main() {
  print(A().price());      // 100 / 2 + 10
  print(B().price());      // (100 + 10) / 2
}` }
      ],
      tip: 'Read from right to left to see who is asked first, and from left to right to see how the result grows.'
    },
    {
      heading: 'A line, not a tree',
      html: `
        <p>Dart sorts everything into one line: class, last mixin, …, first mixin, parent, Object. This is called <b>linearization</b>. In languages with several parents it can be unclear which version counts. In Dart it never is.</p>`,
      examples: [
        { code: dt`
class Base {
  void open() => print('Base');
}
mixin Log on Base {
  @override
  void open() {
    print('Log: before');
    super.open();
    print('Log: after');
  }
}
mixin Check on Base {
  @override
  void open() {
    print('Check: ok');
    super.open();
  }
}

class Door extends Base with Log, Check {
  @override
  void open() {
    print('Door');
    super.open();
  }
}

void main() => Door().open();` }
      ]
    },
    {
      heading: 'When a layer does not call super',
      html: `
        <p>If one layer leaves out <code>super</code>, everything below it is never reached. That can be intended, or a bug that is hard to find. A mixin made for stacking should always call <code>super</code>, and should say so in its comment.</p>`
    }
  ],
  exercises: [
    {
      id: 'ms-order',
      title: 'Put them in order',
      instructions: `<p>Without changing the mixins, put <code>Greeting</code> together so that <code>text()</code> gives <code>*** HELLO ***</code>: first in capitals, then the stars around it.</p>`,
      starter: dt`
class Plain {
  String text() => 'hello';
}
mixin Loud on Plain {
  @override
  String text() => '\${super.text()}'.toUpperCase();
}
mixin Stars on Plain {
  @override
  String text() => '*** \${super.text()} ***';
}

class Greeting extends Plain {}

void main() {
  print(Greeting().text());
}`,
      hint: 'The last mixin is asked first and wraps around the others.',
      solution: dt`
class Plain {
  String text() => 'hello';
}
mixin Loud on Plain {
  @override
  String text() => '\${super.text()}'.toUpperCase();
}
mixin Stars on Plain {
  @override
  String text() => '*** \${super.text()} ***';
}

class Greeting extends Plain with Loud, Stars {}

void main() {
  print(Greeting().text());
}`,
      tests: dt`
test('in capitals, with stars', () { expect(Greeting().text(), '*** HELLO ***'); });
test('both mixins, in the right order', () { uses(r'with\s+Loud\s*,\s*Stars', 'Stars should wrap around Loud, so it comes last.'); });`
    },
    {
      id: 'ms-count',
      title: 'Count the calls',
      instructions: `<p>Write a mixin <code>Counted</code> on <code>Radio</code>. Each call of <code>play</code> raises <code>calls</code> by one, and then the radio plays as before. Use it in <code>StationRadio</code>, together with <code>Echo</code>, which is there already.</p>`,
      starter: dt`
class Radio {
  String play(String song) => song;
}
mixin Echo on Radio {
  @override
  String play(String song) => '\${super.play(song)} ... $song';
}

class StationRadio extends Radio with Echo {}

void main() {
  print(StationRadio().play('jazz'));
}`,
      hint: 'int calls = 0; and in play: calls++; return super.play(song);',
      solution: dt`
class Radio {
  String play(String song) => song;
}
mixin Echo on Radio {
  @override
  String play(String song) => '\${super.play(song)} ... $song';
}
mixin Counted on Radio {
  int calls = 0;
  @override
  String play(String song) {
    calls++;
    return super.play(song);
  }
}

class StationRadio extends Radio with Echo, Counted {}

void main() {
  final r = StationRadio();
  print(r.play('jazz'));
  print(r.calls);
}`,
      tests: dt`
test('plays as before', () { expect(StationRadio().play('jazz'), 'jazz ... jazz'); });
test('counts', () { final r = StationRadio()..play('a')..play('b'); expect(r.calls, 2); });
test('works without the echo too', () { final r = _Plain()..play('x'); expect(r.calls, 1); expect(r.play('y'), 'y'); });
}
class _Plain extends Radio with Counted {}
void _unused() {`
    }
  ],
  quiz: [
    { q: '<code>class C extends P with A, B</code>. All three have <code>m()</code>. Which runs for <code>C().m()</code>?', options: ['P', 'A', 'B', 'All three'], answer: 2, explain: 'The last mixin lies on top.' },
    { q: 'What does <code>super.m()</code> mean inside a mixin?', options: ['The method of <code>Object</code>', 'The method of the next layer below, whoever that is', 'The same method again', 'It is not allowed'], answer: 1, explain: 'It is decided where the class is put together.' },
    { q: 'In the example, <code>with Discount, Fee</code> gave 60. Why not 55?', options: ['Fee is asked first, asks Discount below it, and then adds 10', 'Discount is on top', 'Because of rounding', 'Fee was ignored'], answer: 0, explain: '100 → half is 50 → plus 10.' },
    { q: 'A mixin in the middle does not call <code>super</code>. What happens to the layers below?', options: ['They run anyway', 'They are never reached', 'A compile error', 'They run first'], answer: 1, explain: 'That is why stackable mixins should always call <code>super</code>.' }
  ]
});

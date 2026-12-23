window.LESSONS.push({
  id: 'typedefs-callables',
  title: 'Typedefs and Callable Objects',
  summary: 'A name for a function type, and objects that you can call.',
  sections: [
    {
      heading: 'A name for a type',
      html: `
        <p>Function types become long. <code>typedef</code> gives them a short name that says what they are for. It is only a second name: nothing new is created, and both names fit each other.</p>`,
      examples: [
        { code: dt`
typedef Fare = int Function(int km);

int total(List<int> trips, Fare fare) {
  var sum = 0;
  for (final km in trips) {
    sum += fare(km);
  }
  return sum;
}

int cheap(int km) => km * 5;

void main() {
  final Fare weekend = (km) => 100 + km;
  print(total([10, 20], cheap));
  print(total([10, 20], weekend));
}` }
      ]
    },
    {
      heading: 'Also for other types',
      html: `
        <p>Records, maps, lists: every type can have a second name, also with type parameters.</p>`,
      examples: [
        { code: dt`
typedef Stop = ({String city, int minute});
typedef Json = Map<String, Object?>;
typedef Check<T> = bool Function(T value);

void main() {
  const Stop stop = (city: 'Voss', minute: 495);
  final Json json = {'city': stop.city, 'minute': stop.minute};
  final Check<String> short = (s) => s.length < 5;
  print('$json \${short(stop.city)}');
}` }
      ]
    },
    {
      heading: 'Objects that you can call',
      html: `
        <p>If a class has a method named <code>call</code>, its objects can be used like functions. This is good for a function that has settings or remembers something.</p>`,
      examples: [
        { code: dt`
class Discount(final int percent) {
  int used = 0;

  int call(int cents) {
    used++;
    return cents * (100 - percent) ~/ 100;
  }
}

void main() {
  final student = Discount(25);
  print(student(400));
  print([100, 200].map(student.call).toList());
  print('used \${student.used} times');
}` }
      ]
    },
    {
      heading: 'Four things you can call',
      html: `
        <p>A function with a name, a lambda, a tear-off, and an object with <code>call</code>. All four fit wherever a function type is wanted. An object is torn off by itself when the type asks for it.</p>`,
      examples: [
        { code: dt`
typedef Step = int Function(int);

int plusOne(int n) => n + 1;

class Times(final int by) {
  int call(int n) => n * by;
}

void main() {
  final Step lambda = (n) => n - 1;
  final List<Step> steps = [plusOne, lambda, Times(3).call];
  var n = 4;
  for (final step in steps) {
    n = step(n);
    print(n);
  }
}` }
      ]
    },
    {
      heading: 'Which one?',
      html: `
        <ul><li><b>Function with a name</b>: the normal case, easy to find and test.</li><li><b>Lambda</b>: short, and used in one place.</li><li><b>Closure</b>: needs something from around it.</li><li><b>Object with <code>call</code></b>: has settings that others want to read, or several methods.</li></ul>`,
      tip: 'Use a <code>typedef</code> when the name says more than the type. <code>Fare</code> does. <code>IntToInt</code> does not.'
    }
  ],
  exercises: [
    {
      id: 'tc-rule',
      title: 'Rules for a password',
      instructions: `<p>Declare <code>typedef Rule</code> for a function that takes a <code>String</code> and returns an error text or <code>null</code> (so <code>String?</code>). Complete <code>check</code>, which returns all error texts of the rules, in order.</p>`,
      starter: dt`
List<String> check(String password, List<Object> rules) {
  return [];
}

void main() {
}`,
      hint: 'typedef Rule = String? Function(String password); Then for each rule: if (rule(password) case final e?) errors.add(e);',
      solution: dt`
typedef Rule = String? Function(String password);

List<String> check(String password, List<Rule> rules) {
  return [for (final rule in rules) ?rule(password)];
}

void main() {
  print(check('abc', [
    (p) => p.length < 8 ? 'too short' : null,
    (p) => p.contains('a') ? null : 'no a',
  ]));
}`,
      tests: dt`
String? short(String p) => p.length < 4 ? 'too short' : null;
String? digit(String p) => p.contains(RegExp(r'\d')) ? null : 'no digit';
test('both rules', () { final List<Rule> rules = [short, digit]; expect(check('abc', rules), ['too short', 'no digit']); expect(check('abcd', rules), ['no digit']); expect(check('abc1', rules), []); });`
    },
    {
      id: 'tc-average',
      title: 'An object that remembers',
      instructions: `<p>Write a class <code>Average</code> whose objects can be called with a number. Each call returns the average of <b>all</b> numbers so far, as a <code>double</code>.</p>`,
      starter: dt`
void main() {
  // final avg = Average();
  // print(avg(10));
}`,
      hint: 'Two fields, _sum and _count, and a method double call(num value).',
      solution: dt`
class Average {
  num _sum = 0;
  int _count = 0;

  double call(num value) {
    _sum += value;
    _count++;
    return _sum / _count;
  }
}

void main() {
  final avg = Average();
  print(avg(10));
  print(avg(5));
}`,
      tests: dt`
test('grows with each call', () { final avg = Average(); expectClose(avg(10), 10); expectClose(avg(5), 7.5); expectClose(avg(0), 5); });`
    }
  ],
  quiz: [
    { q: 'What does <code>typedef Fare = int Function(int);</code> create?', options: ['A new class', 'A second name for the same type', 'A function', 'A type that fits only functions called <code>Fare</code>'], answer: 1, explain: 'Every <code>int Function(int)</code> is a <code>Fare</code>.' },
    { q: 'What does a class need so that its objects can be called like functions?', options: ['<code>extends Function</code>', 'A method named <code>call</code>', '<code>operator ()</code>', 'A tear-off'], answer: 1, explain: '<code>student(400)</code> is short for <code>student.call(400)</code>.' },
    { q: 'When is an object with <code>call</code> better than a closure?', options: ['Always', 'When its settings or its state should be readable from outside', 'When it is used only once', 'Never'], answer: 1, explain: '<code>student.used</code> would not be possible with a closure.' },
    { q: 'What fits where an <code>int Function(int)</code> is wanted?', options: ['Only lambdas', 'Named functions, lambdas, tear-offs and the <code>call</code> of an object', 'Only named functions', 'Only typedefs'], answer: 1, explain: 'They are all values of the same type.' }
  ]
});

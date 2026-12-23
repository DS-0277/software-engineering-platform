window.LESSONS.push({
  id: 'late-required',
  title: 'late and required',
  summary: 'A reserved seat that is filled later, values that nobody may forget, and laziness on purpose.',
  sections: [
    {
      heading: 'late: I promise it will be there',
      html: `
        <p>Sometimes a field cannot get its value at once, but it will have one before anybody reads it. <code>late</code> tells the compiler so. The type needs no question mark, and you need no checks.</p>
        <p>The price: Dart now checks when the program <b>runs</b>. If you read it too early, you get a <code>LateInitializationError</code>.</p>`,
      examples: [
        { code: dt`
class Journey {
  late String platform;

  void announce(String p) => platform = p;
}

void main() {
  final j = Journey();
  j.announce('4B');
  print(j.platform);
}` },
        { caption: 'Read before it was set:', expectError: true, code: dt`
class Journey {
  late String platform;
}

void main() {
  print(Journey().platform);
}` }
      ]
    },
    {
      heading: 'late final: once, but later',
      html: `
        <p><code>late final</code> can be set a single time, whenever you are ready. A second try is an error.</p>`,
      examples: [
        { expectError: true, code: dt`
void main() {
  late final String gate;
  gate = 'A';
  print(gate);
  setTwice();
}

late final int seat;

void setTwice() {
  seat = 1;
  seat = 2;
}` }
      ]
    },
    {
      heading: 'Lazy values',
      html: `
        <p>If a <code>late</code> name has a value right where it is declared, that value is worked out only when somebody reads it for the first time. If nobody does, the work is never done. In a class it may even use the other fields.</p>`,
      examples: [
        { code: dt`
class Report {
  final List<int> numbers;
  Report(this.numbers);

  late final int total = _sum();

  int _sum() {
    print('(adding up)');
    return numbers.fold(0, (a, b) => a + b);
  }
}

void main() {
  final r = Report([1, 2, 3]);
  print('created');
  print(r.total);
  print(r.total);
}` }
      ]
    },
    {
      heading: 'required: at the door, not later',
      html: `
        <p>If a value is known when the object is created, ask for it there. A <code>required</code> named parameter makes forgetting impossible, and the compiler checks it instead of the running program.</p>
        <p>You can even write <code>required String? note</code>. That means: null is a fine answer, but you have to say it.</p>`,
      examples: [
        { code: dt`
class Booking {
  final String name;
  final int seats;
  final String? note;
  Booking({required this.name, required this.seats, required this.note});
}

void main() {
  final b = Booking(name: 'Ada', seats: 2, note: null);
  print('\${b.name}, \${b.seats}, \${b.note}');
}` }
      ]
    },
    {
      heading: 'Which one?',
      html: `
        <ol><li>Can the constructor take it? Then <code>required</code>. This is almost always the best answer.</li><li>Is it expensive, or perhaps never needed? Then <code>late final</code> with a value.</li><li>Does a framework set it a moment later? Then <code>late</code>.</li><li>Can it really be missing? Then it is <code>String?</code>, not <code>late</code>.</li></ol>`,
      tip: 'There is no way to ask a <code>late</code> variable whether it has been set. If your program has to ask, it should be nullable.'
    }
  ],
  exercises: [
    {
      id: 'lr-lazy',
      title: 'Only on demand',
      instructions: `<p><code>Trip</code> works out the distance in its constructor, even if nobody asks. Change <code>distance</code> so that <code>measure</code> is called only at the first reading, and only once.</p>`,
      starter: dt`
var calls = 0;

int measure(String from, String to) {
  calls++;
  return (from.length + to.length) * 50;
}

class Trip {
  final String from, to;
  final int distance;
  Trip(this.from, this.to) : distance = measure(from, to);
}

void main() {
  final t = Trip('Oslo', 'Voss');
  print('$calls calls');
  print(t.distance);
}`,
      hint: 'late final int distance = measure(from, to); and a constructor that only takes from and to.',
      solution: dt`
var calls = 0;

int measure(String from, String to) {
  calls++;
  return (from.length + to.length) * 50;
}

class Trip {
  final String from, to;
  late final int distance = measure(from, to);
  Trip(this.from, this.to);
}

void main() {
  final t = Trip('Oslo', 'Voss');
  print('$calls calls');
  print(t.distance);
}`,
      tests: dt`
test('creating costs nothing', () { calls = 0; Trip('Oslo', 'Voss'); expect(calls, 0); });
test('measured once', () { calls = 0; final t = Trip('Oslo', 'Voss'); expect(t.distance, 400); t.distance; expect(calls, 1); });`
    },
    {
      id: 'lr-required',
      title: 'Nothing forgotten',
      instructions: `<p>With this class you can create a half-finished <code>Coach</code> and find out much later. Turn it into one whose constructor needs <code>number</code> and <code>seats</code> by name, both <code>final</code>, and takes <code>quiet</code>, which is <code>false</code> by default.</p>`,
      starter: dt`
class Coach {
  late int number;
  late int seats;
  bool quiet = false;
}

void main() {
  final c = Coach()
    ..number = 3
    ..seats = 60;
  print('\${c.number}: \${c.seats}, quiet: \${c.quiet}');
}`,
      hint: 'Coach({required this.number, required this.seats, this.quiet = false});',
      solution: dt`
class Coach {
  final int number;
  final int seats;
  final bool quiet;
  Coach({required this.number, required this.seats, this.quiet = false});
}

void main() {
  final c = Coach(number: 3, seats: 60);
  print('\${c.number}: \${c.seats}, quiet: \${c.quiet}');
}`,
      tests: dt`
test('a normal coach', () { final c = Coach(number: 3, seats: 60); expect([c.number, c.seats, c.quiet], [3, 60, false]); });
test('a quiet one', () { expectTrue(Coach(seats: 40, number: 7, quiet: true).quiet); });
test('late is gone', () { avoids(r'\blate\b', 'The constructor makes it unnecessary.'); });`
    }
  ],
  quiz: [
    { q: 'What happens when you read a <code>late</code> variable before it has a value?', options: ['You get <code>null</code>', 'It does not compile', 'A <code>LateInitializationError</code> while the program runs', 'You get 0'], answer: 2, explain: '<code>late</code> moves the check from compile time to run time.' },
    { q: 'When is the right side of <code>late final x = work();</code> run?', options: ['At the start of the program', 'When the object is created', 'When <code>x</code> is read for the first time', 'Every time <code>x</code> is read'], answer: 2, explain: 'And only then. If nobody reads it, never.' },
    { q: 'What does <code>required String? note</code> mean?', options: ['A contradiction, it does not compile', 'You must pass something, but <code>null</code> is allowed', 'You may leave it out', 'The text must not be empty'], answer: 1, explain: 'It forces the caller to think about it.' },
    { q: 'A value can really be missing, and the program has to ask whether it is there. Which type?', options: ['<code>late String</code>', '<code>late final String</code>', '<code>String?</code>', '<code>String</code>'], answer: 2, explain: '<code>late</code> cannot be asked. A nullable type can.' }
  ]
});

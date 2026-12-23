window.LESSONS.push({
  id: 'null-operators',
  title: 'The Null-Aware Operators',
  summary: '?. ?? ??= ?[] and !, five small signs for values that may be missing.',
  sections: [
    {
      heading: '?. goes on only if there is something',
      html: `
        <p><code>a?.b</code> means: if <code>a</code> is null, the answer is null. Otherwise, call <code>b</code>. The rest of the chain is skipped too, so one <code>?.</code> can protect a whole row of calls.</p>`,
      examples: [
        { code: dt`
class Passenger {
  final String name;
  final String? email;
  Passenger(this.name, [this.email]);
}

void main() {
  Passenger? p = Passenger('Ada', 'ada@example.com');
  print(p.email?.toUpperCase());
  p = Passenger('Ben');
  print(p.email?.trim().toUpperCase());   // null, and nothing crashes
}` }
      ]
    },
    {
      heading: '?? brings a spare',
      html: `
        <p><code>a ?? b</code> gives <code>a</code>, unless that is null. Then it gives <code>b</code>. The right side is only worked out when it is needed. The result no longer has a question mark, if <code>b</code> has none.</p>`,
      examples: [
        { code: dt`
void main() {
  String? note;
  print(note ?? 'no note');
  print(note?.length ?? 0);        // both together, very common

  final prices = {'Oslo': 40};
  final int price = prices['Voss'] ?? 30;
  print(price);
}` }
      ]
    },
    {
      heading: '??= fills a gap',
      html: `
        <p><code>x ??= value</code> gives <code>x</code> a value only if it has none yet. It is often used for something that is expensive to make and should be made only once.</p>`,
      examples: [
        { code: dt`
String? _timetable;

String timetable() {
  return _timetable ??= loadTimetable();
}

String loadTimetable() {
  print('(loading...)');
  return 'Oslo 08:15';
}

void main() {
  print(timetable());
  print(timetable());       // no second loading
}` }
      ]
    },
    {
      heading: 'Collections: ?[] and elements that vanish',
      html: `
        <p><code>list?[0]</code> looks into a list that may be missing. And inside a list, a set or a map you can write <code>?value</code>: if it is null, that element is simply left out.</p>`,
      examples: [
        { code: dt`
void main() {
  List<String>? stops;
  print(stops?[0]);

  final String? dog = null;
  final String? bag = 'suitcase';
  print(['ticket', ?dog, ?bag]);
}` }
      ]
    },
    {
      heading: '! is a promise',
      html: `
        <p><code>x!</code> says: I know that this is not null, trust me. If you are wrong, the program stops right there. Use it only when you know something the compiler cannot see, and prefer any of the others.</p>`,
      examples: [
        { expectError: true, code: dt`
void main() {
  final prices = {'Oslo': 40};
  print(prices['Oslo']! + 5);
  print(prices['Voss']! + 5);
}` }
      ],
      tip: 'Whenever you type <code>!</code>, stop for a second and ask what the reader of the crash message would like to know. <code>?? (throw StateError(\'no price for $city\'))</code> says it much better.'
    }
  ],
  exercises: [
    {
      id: 'no-initials',
      title: 'Initials',
      instructions: `<p>Complete <code>initials</code>. The middle name may be missing. <code>'Ada', 'May', 'Lind'</code> gives <code>A.M.L.</code>, and without the middle name <code>A.L.</code></p>`,
      starter: dt`
String initials(String first, String? middle, String last) {
  return '\${first[0]}.\${last[0]}.';
}

void main() {
  print(initials('Ada', 'May', 'Lind'));
  print(initials('Ada', null, 'Lind'));
}`,
      hint: 'A list that leaves out what is null: [first, ?middle, last], then map to the first letters. Or: middle == null ? \'\' : \'${middle[0]}.\'',
      solution: dt`
String initials(String first, String? middle, String last) {
  return [first, ?middle, last].map((n) => '\${n[0]}.').join();
}

void main() {
  print(initials('Ada', 'May', 'Lind'));
  print(initials('Ada', null, 'Lind'));
}`,
      tests: dt`
test('three names', () { expect(initials('Ada', 'May', 'Lind'), 'A.M.L.'); });
test('two names', () { expect(initials('Ada', null, 'Lind'), 'A.L.'); });`
    },
    {
      id: 'no-seat',
      title: 'Where do I sit?',
      instructions: `<p>A booking may be missing, and even a booking may have no seat. Complete <code>seatOf</code> in one expression: the seat in capitals, or <code>no seat</code>. Do not use <code>!</code>.</p>`,
      starter: dt`
class Booking {
  final String? seat;
  Booking(this.seat);
}

String seatOf(Booking? booking) {
  return booking!.seat!;
}

void main() {
  print(seatOf(Booking('12a')));
  print(seatOf(null));
}`,
      hint: 'booking?.seat?.toUpperCase() ?? \'no seat\'',
      solution: dt`
class Booking {
  final String? seat;
  Booking(this.seat);
}

String seatOf(Booking? booking) {
  return booking?.seat?.toUpperCase() ?? 'no seat';
}

void main() {
  print(seatOf(Booking('12a')));
  print(seatOf(null));
}`,
      tests: dt`
test('a seat', () { expect(seatOf(Booking('12a')), '12A'); });
test('a booking without a seat', () { expect(seatOf(Booking(null)), 'no seat'); });
test('no booking', () { expect(seatOf(null), 'no seat'); });
test('no promises', () { avoids(r'\w!', 'Do it without the exclamation mark.'); });`
    },
    {
      id: 'no-cache',
      title: 'Look it up only once',
      instructions: `<p><code>distance</code> asks <code>measure</code> every time, and that is slow. Remember the answer for each city in <code>_known</code>, so that <code>measure</code> is called only once for each.</p>`,
      starter: dt`
var calls = 0;

int measure(String city) {
  calls++;
  return city.length * 100;
}

final _known = <String, int>{};

int distance(String city) {
  return measure(city);
}

void main() {
  print(distance('Voss'));
  print(distance('Voss'));
  print('$calls calls');
}`,
      hint: '??= also works with a map: return _known[city] ??= measure(city);',
      solution: dt`
var calls = 0;

int measure(String city) {
  calls++;
  return city.length * 100;
}

final _known = <String, int>{};

int distance(String city) {
  return _known[city] ??= measure(city);
}

void main() {
  print(distance('Voss'));
  print(distance('Voss'));
  print('$calls calls');
}`,
      tests: dt`
test('right answers', () { expect(distance('Oslo'), 400); expect(distance('Bergen'), 600); });
test('each city is measured once', () { calls = 0; distance('Paris'); distance('Paris'); distance('Rome'); distance('Paris'); expect(calls, 2); });`
    }
  ],
  quiz: [
    { q: '<code>name?.trim().length</code>, and <code>name</code> is null. What happens?', options: ['An error at <code>length</code>', 'The whole chain gives <code>null</code>', '0', 'It does not compile'], answer: 1, explain: 'Once the first link is missing, the rest of the chain is skipped.' },
    { q: 'What is the difference between <code>??</code> and <code>??=</code>?', options: ['None', '<code>??</code> gives a value, <code>??=</code> also stores it', '<code>??=</code> is for numbers only', '<code>??</code> is older'], answer: 1, explain: '<code>x ??= 5</code> means: if <code>x</code> is null, make it 5.' },
    { q: 'What does <code>[1, ?x, 3]</code> give when <code>x</code> is null?', options: ['<code>[1, null, 3]</code>', '<code>[1, 3]</code>', 'An error', '<code>[1, 0, 3]</code>'], answer: 1, explain: 'The question mark leaves the element out.' },
    { q: '<code>prices[\'Voss\']!</code> and there is no Voss. What happens?', options: ['<code>null</code>', '0', 'A compile error', 'The program stops with an error at this place'], answer: 3, explain: '<code>!</code> turns a visible question into a possible crash.' }
  ]
});

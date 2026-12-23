window.LESSONS.push({
  id: 'var-final-const',
  title: 'var, final and const',
  summary: 'Three ways to give a value a name, and which one to reach for first.',
  sections: [
    {
      heading: 'var: a name that can change',
      html: `
        <p><code>var</code> declares a name and gives it a value. Later you can give it another one. Dart works out the <b>type</b> from the first value, and that type stays.</p>`,
      examples: [
        { code: dt`
void main() {
  var passengers = 12;
  passengers = passengers + 3;
  passengers += 5;
  passengers++;
  print(passengers);
}` },
        { caption: 'The type is fixed. Text does not fit into a name that holds whole numbers:', expectError: true, code: dt`
void main() {
  var passengers = 12;
  passengers = 'many';
  print(passengers);
}` }
      ]
    },
    {
      heading: 'final: set once',
      html: `
        <p><code>final</code> also takes a value, but only one time. After that the name always means the same thing. When you read <code>final</code>, you know that nothing further down changes it.</p>
        <p>Most names never change, so many Dart programmers write <code>final</code> first and switch to <code>var</code> only when they have to.</p>`,
      examples: [
        { code: dt`
void main() {
  final departure = '08:15';
  print(departure);
}` },
        { caption: 'A second value is refused before the program starts:', expectError: true, code: dt`
void main() {
  final departure = '08:15';
  departure = '08:30';
  print(departure);
}` }
      ]
    },
    {
      heading: 'const: known before the program runs',
      html: `
        <p><code>const</code> goes one step further. The value must be known while the program is being <b>compiled</b>. A number you type is known. The current time is not.</p>`,
      examples: [
        { code: dt`
void main() {
  const seatsPerCoach = 60;
  const coaches = 7;
  const seats = seatsPerCoach * coaches;   // the compiler calculates this
  final now = DateTime.now();              // only known when it runs
  print(seats);
  print(now.year > 2000);
}` },
        { caption: 'The compiler cannot know the time of day at which you will run this:', expectError: true, code: dt`
void main() {
  const now = DateTime.now();
  print(now);
}` }
      ],
      tip: 'Names for constants are written like other names in Dart: <code>seatsPerCoach</code>, not <code>SEATS_PER_COACH</code>.'
    },
    {
      heading: 'Fixed name or fixed thing?',
      html: `
        <p>This is the difference that matters most. <code>final</code> fixes the <b>name</b>. If the thing behind it can change, it still can. <code>const</code> fixes the <b>thing</b> as well, all the way down.</p>`,
      examples: [
        { code: dt`
void main() {
  final stops = ['Oslo', 'Voss'];
  stops.add('Bergen');            // the list grows, the name stays
  print(stops);

  const line = ['Oslo', 'Voss'];
  try {
    line.add('Bergen');
  } catch (e) {
    print('A const list says: $e');
  }
}` }
      ]
    },
    {
      heading: 'Writing the type yourself',
      html: `
        <p>Instead of <code>var</code> you can write the type, and after <code>final</code> or <code>const</code> too. Usually you leave it out. Write it when there is no value yet, when you want a wider type than Dart would choose, or when it helps the reader.</p>
        <p>A name without a value must get one before you read it. The compiler follows every path through your code and checks this.</p>`,
      examples: [
        { code: dt`
void main() {
  int platform = 4;
  final double price = 12;       // 12 would be an int, but double is asked for
  final String message;          // no value yet

  if (platform < 5) {
    message = 'In the main hall';
  } else {
    message = 'Across the bridge';
  }
  print('$message, $price');
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'vf-count',
      title: 'Count the passengers',
      instructions: `<p>Start a changeable <code>passengers</code> at 0. Add 40, take 12 away, then add one with <code>++</code>. Each step is its own statement. Print the result.</p>`,
      starter: dt`
void main() {
  final passengers = 0;
  print(passengers);
}`,
      hint: 'final cannot change, so use var. Then += 40, -= 12 and ++.',
      solution: dt`
void main() {
  var passengers = 0;
  passengers += 40;
  passengers -= 12;
  passengers++;
  print(passengers);
}`,
      tests: dt`
test('prints 29', () { expect(output, '29'); });
test('starts at 0 with var', () { uses(r'(var|int)\s+passengers\s*=\s*0', 'Start with: var passengers = 0;'); });`
    },
    {
      id: 'vf-pick',
      title: 'Pick the strictest one',
      instructions: `<p>Outside <code>main</code> there are three names. None of them ever gets a second value. Declare each with the <b>strictest</b> word that compiles: <code>const</code> if you can, <code>final</code> if not.</p>`,
      starter: dt`
var seats = 60;
var opened = DateTime.now();
var platforms = ['A', 'B'];

void main() {
  print(seats);
  print(platforms);
}`,
      hint: 'Which of the three values does the compiler already know? Only DateTime.now() has to wait until the program runs.',
      solution: dt`
const seats = 60;
final opened = DateTime.now();
const platforms = ['A', 'B'];

void main() {
  print(seats);
  print(platforms);
}`,
      tests: dt`
test('seats is const', () { uses(r'const\s+(int\s+)?seats', 'The compiler knows 60.'); });
test('platforms is const', () { uses(r'const\s+(List<String>\s+)?platforms', 'A list of fixed texts can be const.'); });
test('opened is final', () { uses(r'final\s+(DateTime\s+)?opened', 'The time is only known at run time.'); });
test('no var is left', () { avoids(r'\bvar\b', 'None of these names changes.'); });`
    },
    {
      id: 'vf-later',
      title: 'One value, decided later',
      instructions: `<p>Complete <code>fare</code>. Declare <code>final int price;</code> without a value, give it 0 when <code>age</code> is under 6, 20 when it is under 16 and 40 otherwise. Then return it.</p>`,
      starter: dt`
int fare(int age) {
  return 40;
}

void main() {
  print(fare(10));
}`,
      hint: 'if (age < 6) { price = 0; } else if (age < 16) { price = 20; } else { price = 40; }',
      solution: dt`
int fare(int age) {
  final int price;
  if (age < 6) {
    price = 0;
  } else if (age < 16) {
    price = 20;
  } else {
    price = 40;
  }
  return price;
}

void main() {
  print(fare(10));
}`,
      tests: dt`
test('small children ride free', () { expect(fare(5), 0); });
test('from 6 it is 20', () { expect(fare(6), 20); expect(fare(15), 20); });
test('from 16 it is 40', () { expect(fare(16), 40); });
test('price is final', () { uses(r'final\s+int\s+price\s*;', 'Declare it without a value: final int price;'); });`
    }
  ],
  quiz: [
    { q: 'Which word fits a value that is calculated when the program runs and never changes afterwards?', options: ['<code>var</code>', '<code>final</code>', '<code>const</code>', 'None of them'], answer: 1, explain: '<code>const</code> needs the value while compiling. <code>final</code> can wait for it.' },
    { q: '<code>final stops = [\'Oslo\'];</code> What is not allowed?', options: ['<code>stops.add(\'Voss\')</code>', '<code>stops.clear()</code>', '<code>stops = [\'Voss\']</code>', '<code>print(stops)</code>'], answer: 2, explain: 'The name is fixed. The list behind it can still change.' },
    { q: 'What is the type of <code>x</code> after <code>var x = 5;</code>?', options: ['It has none, <code>var</code> means anything', '<code>int</code>, and it stays that way', '<code>num</code>', 'It changes with each value'], answer: 1, explain: '<code>var</code> lets Dart work out the type once. For a name that takes anything there is <code>dynamic</code>, which Chapter 9 explains.' },
    { q: 'Which of these compiles?', options: ['<code>const t = DateTime.now();</code>', '<code>const n = 3 * 60;</code>', '<code>const r = Random().nextInt(6);</code>', '<code>const l = readFile();</code>'], answer: 1, explain: 'The compiler can multiply. It cannot look at your clock, your files or your dice.' }
  ]
});

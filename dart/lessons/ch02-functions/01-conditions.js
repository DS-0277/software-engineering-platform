window.LESSONS.push({
  id: 'conditions',
  title: 'Conditions and Operators',
  summary: 'if and else, comparing, combining questions, and choosing a value on the spot.',
  sections: [
    {
      heading: 'if, else if, else',
      html: `
        <p><code>if</code> runs a block only when its condition is true. The first branch that fits wins, and the rest are skipped. So put the narrow questions before the wide ones.</p>`,
      examples: [
        { code: dt`
void main() {
  final minutesLate = 7;
  if (minutesLate == 0) {
    print('On time');
  } else if (minutesLate < 10) {
    print('A little late');
  } else {
    print('Get a coffee');
  }
}` }
      ],
      tip: 'Leave out the braces only when the whole <code>if</code> fits on one line: <code>if (late) return;</code>. That is also what the Dart style guide says.'
    },
    {
      heading: 'Comparing and combining',
      html: `
        <p>Six operators compare: <code>==</code>, <code>!=</code>, <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code>. Two more ask about types: <code>is</code> and <code>is!</code>.</p>
        <p><code>&amp;&amp;</code> means both, <code>||</code> means at least one, <code>!</code> turns the answer around. Dart stops as soon as the answer is certain. In <code>a &amp;&amp; b</code>, if <code>a</code> is false, <code>b</code> is not even looked at. You can use that to protect the right side.</p>`,
      examples: [
        { code: dt`
void main() {
  final stops = <String>[];
  if (stops.isNotEmpty && stops[0] == 'Oslo') {
    print('Starts in Oslo');
  } else {
    print('No, and nothing crashed');
  }
  Object ticket = 'A-17';
  print(ticket is String);
  print(ticket is! int);
}` }
      ]
    },
    {
      heading: 'A value on the spot',
      html: `
        <p>The <b>conditional expression</b> <code>question ? yes : no</code> gives a value, so it fits inside another expression. Use it for two short values. For anything longer, <code>if</code> is easier to read. From Chapter 6 on you will also have <code>switch</code> expressions.</p>`,
      examples: [
        { code: dt`
void main() {
  final tickets = 1;
  print('$tickets \${tickets == 1 ? 'ticket' : 'tickets'}');
}` }
      ]
    },
    {
      heading: 'Short forms for changing a value',
      html: `
        <p><code>x += 2</code> means <code>x = x + 2</code>, and the same works for <code>-=</code>, <code>*=</code>, <code>~/=</code> and others. <code>x++</code> adds one. If you use the <b>value</b> of <code>x++</code>, you get the old one, and with <code>++x</code> the new one. Most people keep <code>x++</code> on a line of its own and never have to think about it.</p>`,
      examples: [
        { code: dt`
void main() {
  var seat = 5;
  print(seat++);     // 5, then it becomes 6
  print(seat);       // 6
  print(++seat);     // 7
  seat *= 2;
  print(seat);
}` }
      ]
    },
    {
      heading: 'What comes first',
      html: `
        <p>Multiplying comes before adding, adding before comparing, comparing before <code>&amp;&amp;</code>, and <code>&amp;&amp;</code> before <code>||</code>. When you have to think about it, your reader has to as well, so add parentheses. They cost nothing.</p>`,
      examples: [
        { code: dt`
void main() {
  final child = false, weekend = false, holiday = true;
  print(child && weekend || holiday);
  print(child && (weekend || holiday));
  print(1 + 2 * 3 == 7);
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'co-fare',
      title: 'Who pays what?',
      instructions: `<p>Complete <code>fare</code>. Under 6: 0. From 6 to 15, and from 67 on: 20. Everybody else: 40.</p>`,
      starter: dt`
int fare(int age) {
  return 40;
}

void main() {
  print(fare(10));
}`,
      hint: 'if (age < 6) return 0; then if (age < 16 || age >= 67) return 20;',
      solution: dt`
int fare(int age) {
  if (age < 6) return 0;
  if (age < 16 || age >= 67) return 20;
  return 40;
}

void main() {
  print(fare(10));
}`,
      tests: dt`
test('small children', () { expect(fare(0), 0); expect(fare(5), 0); });
test('children', () { expect(fare(6), 20); expect(fare(15), 20); });
test('adults', () { expect(fare(16), 40); expect(fare(66), 40); });
test('seniors', () { expect(fare(67), 20); });`
    },
    {
      id: 'co-leap',
      title: 'A leap year?',
      instructions: `<p>A year is a leap year if it can be divided by 4, but not by 100, unless it can be divided by 400. Complete <code>isLeap</code> with a single expression.</p>`,
      starter: dt`
bool isLeap(int year) {
  return year % 4 == 0;
}

void main() {
  print(isLeap(1900));
}`,
      hint: 'Two ways to be a leap year, joined by ||: (by 4 and not by 100), or by 400.',
      solution: dt`
bool isLeap(int year) {
  return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}

void main() {
  print(isLeap(1900));
}`,
      tests: dt`
test('2024 and 2028', () { expectTrue(isLeap(2024)); expectTrue(isLeap(2028)); });
test('1900 and 2100 are not', () { expectFalse(isLeap(1900)); expectFalse(isLeap(2100)); });
test('2000 is', () { expectTrue(isLeap(2000)); });
test('2023 is not', () { expectFalse(isLeap(2023)); });`
    },
    {
      id: 'co-word',
      title: 'One minute, two minutes',
      instructions: `<p>Complete <code>wait</code> with a conditional expression: <code>1</code> gives <code>1 minute</code>, everything else <code>n minutes</code>, and <code>0</code> gives <code>now</code>.</p>`,
      starter: dt`
String wait(int n) {
  return '$n minutes';
}

void main() {
  print(wait(1));
}`,
      hint: 'return n == 0 ? \'now\' : n == 1 ? \'1 minute\' : \'$n minutes\';',
      solution: dt`
String wait(int n) {
  return n == 0 ? 'now' : n == 1 ? '1 minute' : '$n minutes';
}

void main() {
  print(wait(1));
}`,
      tests: dt`
test('now', () { expect(wait(0), 'now'); });
test('one', () { expect(wait(1), '1 minute'); });
test('many', () { expect(wait(12), '12 minutes'); });`
    }
  ],
  quiz: [
    { q: '<code>if (list.isNotEmpty &amp;&amp; list[0] == 5)</code>. The list is empty. What happens?', options: ['An error, there is no element 0', 'The right side is not looked at, and the branch is skipped', 'The branch runs', '<code>list[0]</code> gives <code>null</code>'], answer: 1, explain: '<code>&amp;&amp;</code> stops at the first false.' },
    { q: '<code>var x = 3; print(x++);</code> What is printed?', options: ['3', '4', 'An error', '2'], answer: 0, explain: '<code>x++</code> gives the old value, then adds one.' },
    { q: 'What does <code>a || b &amp;&amp; c</code> mean?', options: ['<code>(a || b) &amp;&amp; c</code>', '<code>a || (b &amp;&amp; c)</code>', 'It depends on the types', 'It does not compile'], answer: 1, explain: '<code>&amp;&amp;</code> binds more strongly than <code>||</code>. Write the parentheses anyway.' },
    { q: 'What does <code>x is! int</code> ask?', options: ['Is x a whole number?', 'Is x something other than an int?', 'Is x not null?', 'It sets x to an int'], answer: 1, explain: '<code>is!</code> is the opposite of <code>is</code>.' }
  ]
});

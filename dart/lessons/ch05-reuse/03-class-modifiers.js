window.LESSONS.push({
  id: 'class-modifiers',
  title: 'Class Modifiers',
  summary: 'base, interface, final, sealed and abstract: what others may do with your class.',
  sections: [
    {
      heading: 'Why limit anything?',
      html: `
        <p>By default, everybody can extend and implement your class. That is friendly, but it ties your hands. If you add a method tomorrow, every class that implements yours is suddenly incomplete.</p>
        <p>Since Dart 3 you can write in front of <code>class</code> what you allow. All of these limits apply only <b>outside your own library</b> (your file). Inside it you may do anything, except create an abstract class.</p>`
    },
    {
      heading: 'The five words',
      html: `
        <ul><li><code>abstract</code>: cannot be created. Everything else is allowed.</li><li><code>interface</code>: others may <b>implement</b> it, but not extend it.</li><li><code>base</code>: others may <b>extend</b> it, but not implement it.</li><li><code>final</code>: neither. Others can only use it.</li><li><code>sealed</code>: like abstract, and only this file knows all its children. So a <code>switch</code> can check whether you have thought of every one (Chapter 6).</li></ul>`,
      examples: [
        { code: dt`
import 'plugs.dart';

class Fake implements Payment {        // allowed: it is an interface
  @override
  bool pay(int cents) => true;
}

void main() {
  print(Fake().pay(5));
  print(Clock().now);                  // final: using it is fine
}

// === plugs.dart ===
abstract interface class Payment {
  bool pay(int cents);
}

final class Clock {
  String get now => '08:15';
}` },
        { caption: 'A final class cannot be extended from outside:', expectError: true, code: dt`
import 'clock.dart';

class MyClock extends Clock {}

void main() {
  print(MyClock().now);
}

// === clock.dart ===
final class Clock {
  String get now => '08:15';
}` }
      ]
    },
    {
      heading: 'Children must take a stand',
      html: `
        <p>If you extend a <code>base</code> or <code>final</code> class (which you can only do in the same file for <code>final</code>), the child has to be <code>base</code>, <code>final</code> or <code>sealed</code> itself. Otherwise the limit could be got around with a detour.</p>`,
      examples: [
        { expectError: true, code: dt`
base class Engine {
  void start() => print('running');
}

class DieselEngine extends Engine {}

void main() {
  DieselEngine().start();
}` }
      ]
    },
    {
      heading: 'Combining them',
      html: `
        <p>Some combinations are useful. <code>abstract interface class</code> is a pure promise. <code>abstract base class</code> is a half-finished parent that others complete, and nobody can imitate it. Others make no sense and are refused, such as <code>sealed abstract</code>, because sealed is abstract already.</p>`
    },
    {
      heading: 'Which one do you need?',
      html: `
        <p>In a normal app, almost none. <code>sealed</code> is the exception: you will use it often. The others are for people who write packages and want to change them later without breaking other people's code.</p>`,
      tip: 'Not sure? Start strict. You can open a <code>final</code> class later without hurting anyone. The other direction breaks code.'
    }
  ],
  exercises: [
    {
      id: 'cm-payment',
      title: 'Only a promise',
      instructions: `<p><code>Payment</code> should be a pure promise that other files can implement but not extend, and nobody can create. <code>Receipt</code> should only be used, neither extended nor implemented elsewhere. Add the right modifiers.</p>`,
      starter: dt`
class Payment {
  bool pay(int cents) => true;
}

class Receipt {
  final int cents;
  Receipt(this.cents);
}

void main() {
  print(Receipt(500).cents);
}`,
      hint: 'abstract interface class Payment { bool pay(int cents); } and one word in front of class Receipt.',
      solution: dt`
abstract interface class Payment {
  bool pay(int cents);
}

final class Receipt {
  final int cents;
  Receipt(this.cents);
}

void main() {
  print(Receipt(500).cents);
}`,
      tests: dt`
test('Payment is a pure promise', () { uses(r'abstract\s+interface\s+class\s+Payment', 'abstract and interface together.'); uses(r'bool\s+pay\s*\(\s*int\s+cents\s*\)\s*;', 'pay should have no body.'); });
test('Receipt is closed', () { uses(r'final\s+class\s+Receipt', 'Neither extend nor implement: that is final.'); expect(Receipt(5).cents, 5); });
test('Payment can be implemented', () { expect(_Cash().pay(5), true); });
}
class _Cash implements Payment { bool pay(int cents) => true; }
void _unused() {`
    },
    {
      id: 'cm-table',
      title: 'Who may do what?',
      instructions: `<p>Complete <code>allowed(modifier, action)</code>. It says whether code in <b>another</b> file may do this. Modifiers: <code>''</code> (none), <code>interface</code>, <code>base</code>, <code>final</code>, <code>sealed</code>. Actions: <code>extend</code>, <code>implement</code>.</p>`,
      starter: dt`
bool allowed(String modifier, String action) {
  return true;
}

void main() {
  print(allowed('final', 'extend'));
}`,
      hint: 'Two of them forbid everything. interface allows only implement, base only extend.',
      solution: dt`
bool allowed(String modifier, String action) {
  if (modifier == 'final' || modifier == 'sealed') return false;
  if (modifier == 'interface') return action == 'implement';
  if (modifier == 'base') return action == 'extend';
  return true;
}

void main() {
  print(allowed('final', 'extend'));
}`,
      tests: dt`
test('no modifier', () { expectTrue(allowed('', 'extend')); expectTrue(allowed('', 'implement')); });
test('interface and base', () { expect([allowed('interface', 'extend'), allowed('interface', 'implement'), allowed('base', 'extend'), allowed('base', 'implement')], [false, true, true, false]); });
test('final and sealed', () { expect([allowed('final', 'extend'), allowed('final', 'implement'), allowed('sealed', 'extend'), allowed('sealed', 'implement')], [false, false, false, false]); });`
    }
  ],
  quiz: [
    { q: 'Where do the limits of <code>base</code>, <code>interface</code> and <code>final</code> apply?', options: ['Everywhere', 'Only outside the library in which the class stands', 'Only in tests', 'Only in packages from pub.dev'], answer: 1, explain: 'In your own file you may still extend your <code>final</code> class.' },
    { q: 'You want others to imitate your class in their tests, but never to build on its code. Which word?', options: ['<code>base</code>', '<code>interface</code>', '<code>final</code>', '<code>sealed</code>'], answer: 1, explain: '<code>implements</code> is allowed, <code>extends</code> is not.' },
    { q: 'What is special about <code>sealed</code>?', options: ['It hides the class', 'All its children are in the same file, so a <code>switch</code> can be checked for completeness', 'It can only be created once', 'It is faster'], answer: 1, explain: 'More about this in Chapter 6.' },
    { q: 'Why start with <code>final</code> when you are not sure?', options: ['It uses less memory', 'Opening it later hurts nobody, closing it later breaks other people\'s code', 'The compiler asks for it', 'Tests need it'], answer: 1, explain: 'A promise you never gave does not have to be kept.' }
  ]
});

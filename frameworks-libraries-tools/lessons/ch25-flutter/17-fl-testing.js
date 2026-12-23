window.LESSONS.push({
  id: 'fl-testing',
  title: 'Testing Flutter apps',
  summary: 'The four kinds of tests (unit, widget, golden and integration), finding and tapping widgets with a WidgetTester, pump and pumpAndSettle, fake repositories instead of a real server, what is worth testing, and tests that keep working when the design changes.',
  sections: [
    { heading: 'The problem', html: fm`
You change the voucher code. Does the basket still work? You start the app, tap through six pages, order something, and find nothing wrong. A week later a customer writes that the minus button goes below zero.

A person needs minutes to walk through an app and forgets half of it. A test needs milliseconds and forgets nothing. Flutter was built with this in mind: a test can start a page without a phone, tap on it and look at the result.` },
    { heading: 'How it works', html: fm`
<table><tr><th>Kind</th><th>What it checks</th><th>Speed</th><th>How many</th></tr><tr><td>**Unit**</td><td>A class or function without a screen: view models, repositories, prices</td><td>very fast</td><td>many</td></tr><tr><td>**Widget**</td><td>One page or widget, in memory: does it show the right thing and react?</td><td>fast</td><td>many</td></tr><tr><td>**Golden**</td><td>A picture of a widget, compared pixel by pixel with a saved one</td><td>fast</td><td>a few</td></tr><tr><td>**Integration**</td><td>The complete app on a real device or browser</td><td>slow</td><td>the 3 to 5 most important paths</td></tr></table>

**A widget test:**

~~~
testWidgets('plus increases the amount', (tester) async {
  await tester.pumpWidget(const MaterialApp(home: BasketPage()));     // start

  await tester.tap(find.byIcon(Icons.add));                           // do
  await tester.pump();

  expect(find.text('1'), findsOneWidget);                             // check
});
~~~

- **Find**: ‹find.text('Order')›, ‹find.byIcon›, ‹find.byType(FilledButton)›, ‹find.byKey›, ‹find.bySemanticsLabel›, and ‹find.descendant(of: …, matching: …)› for "the price *in this row*".
- **Do**: ‹tap›, ‹enterText›, ‹drag›, ‹longPress›.
- **Wait**: a test has no clock of its own. ‹pump()› draws **one** frame. ‹pump(duration)› moves the clock forward. ‹pumpAndSettle()› draws frames until nothing moves any more.
- **Check**: ‹findsOneWidget›, ‹findsNothing›, ‹findsNWidgets(3)›.

**Fakes.** A test must not need the internet. Because your classes get their helpers through the constructor (lesson [[#fl-architecture|25.13]]), you can pass in a fake:

~~~
class FakeBreads implements BreadRepository {
  @override
  Future<List<Bread>> all() async => [const Bread(name: 'Rye', price: 5)];
}
~~~

‹group›, ‹setUp› and the matchers are the same as in the Dart course: [[testing|testing in Dart]] and [[fakes-mocks|fakes and mocks]].` },
    { heading: 'Under the hood', html: fm`
‹testWidgets› does not open a window. It uses a special **binding**, in which the screen is 800 by 600 and time stands still. That is why a test with a timer of ten seconds takes a millisecond: ‹pump(const Duration(seconds: 10))› simply moves the clock.

This also explains the most common surprises:

- After a tap, the screen is still the old one until you ‹pump›.
- ‹pumpAndSettle› never ends when there is a ‹CircularProgressIndicator›, because it never stops moving. It gives up with a timeout. Use ‹pump(duration)›.
- All text is drawn with a test font in which each letter is a square. A golden picture therefore looks strange unless you load your real fonts.
- ‹http› calls return status 400 by default, so that no test depends on the network by accident.

**In this course**, your tests run in the real app on the phone next to the editor, with a real clock. So you can watch them. The code is the same. On your computer they run with ‹flutter test›, without a phone.` },
    { heading: 'Worked example', html: fm`
A page and its tests. Press Run and watch the phone: the tests tap on it by themselves, and the console lists the results.

Then break the page on purpose, for example by writing ‹amount + 2›, and run it again. **A test that you have never seen fail proves nothing.**` },
    { heading: 'In real tools', html: fm`
~~~
$ flutter test                          # all tests in test/
$ flutter test --update-goldens         # accept new pictures
$ flutter test --coverage               # which lines were run?
$ flutter test integration_test -d chrome    # the whole app, in a browser or on a device
~~~

- **mocktail** creates fakes that remember how they were called.
- **Patrol** can also press buttons that do not belong to your app, such as the question for a permission.
- **alchemist** makes golden tests easier to manage. Make the pictures on one kind of computer only, because fonts look slightly different on each system.
- **Maestro** and **Firebase Test Lab** run a finished app on many devices.
- Run ‹flutter test› automatically for each pull request (lesson [[#fl-ship|25.21]]).` },
    { heading: 'Common mistakes', html: fm`
- **Forgetting ‹pump›** after a tap.
- **Testing the insides**: "there is a Column with three children". The first change of the design breaks it, although nothing is broken for the user. Test what a user can see and do.
- **‹find.text('Order')› finds two**: the title and the button. Say which one: ‹find.widgetWithText(FilledButton, 'Order')›.
- **Tests that depend on each other**, or on today's date. Pass the date in.
- **A real server in a test.** One day it is slow, and your tests are red without a reason.
- **100% coverage as the goal.** You then test getters, and still miss the voucher.` },
    { heading: 'Best practices', html: fm`
- First test the rules (view models, prices) with unit tests, then the behaviour of each page, then a few complete paths.
- Name a test like a sentence: "an empty basket cannot be ordered".
- When you find a bug, first write the test that shows it, then repair it.
- Start, do, check, with an empty line between them.
- If something is hard to test, it is usually in the wrong place. Move the logic out of the widget.` }
  ],
  phones: [{
    id: 'fl-testing-watch', title: 'Watch the tests at work',
    brief: 'The tests below run on the phone and print their results. Break the page on purpose and run again.',
    code: fl`
// === main.dart ===
${flApp('AmountPage()', 'teal')}

class AmountPage extends StatefulWidget {
  const AmountPage({super.key});
  @override
  State<AmountPage> createState() => _AmountPageState();
}

class _AmountPageState extends State<AmountPage> {
  int amount = 0;

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: Column(
            mainAxisSize: .min,
            children: [
              Text('$amount', style: const TextStyle(fontSize: 80)),
              Row(
                mainAxisSize: .min,
                children: [
                  IconButton(iconSize: 48, icon: const Icon(Icons.remove), onPressed: () => setState(() => amount = amount > 0 ? amount - 1 : 0)),
                  IconButton(iconSize: 48, icon: const Icon(Icons.add), onPressed: () => setState(() => amount = amount + 1)),
                ],
              ),
              FilledButton(onPressed: amount == 0 ? null : () {}, child: const Text('Order')),
            ],
          ),
        ),
      );
}

// === amount_page_test.dart ===
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'main.dart';

void main() {
  testWidgets('it starts at 0', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: AmountPage()));

    expect(find.text('0'), findsOneWidget);
  });

  testWidgets('plus and minus change the amount', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: AmountPage()));

    await tester.tap(find.byIcon(Icons.add));
    await tester.tap(find.byIcon(Icons.add));
    await tester.tap(find.byIcon(Icons.remove));
    await tester.pump();

    expect(find.text('1'), findsOneWidget);
  });

  testWidgets('the amount never goes below 0', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: AmountPage()));

    await tester.tap(find.byIcon(Icons.remove));
    await tester.pump();

    expect(find.text('0'), findsOneWidget);
  });

  testWidgets('an empty order cannot be sent', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: AmountPage()));

    final button = tester.widget<FilledButton>(find.byType(FilledButton));
    expect(button.onPressed, isNull);
  });
}
`,
    tryit: ['Change <code>amount + 1</code> to <code>amount + 2</code>. Which tests fail, and what do they say?', 'Remove the <code>pump()</code> in the second test. Here it may still pass, because the clock is real. In <code>flutter test</code> it would fail.']
  }],
  recap: [
    'Many unit and widget tests, a few golden tests, 3 to 5 integration tests.',
    'Start, do, pump, check. Without a pump the test sees the old screen.',
    'Find things as a user would: by text, icon and label.',
    'Pass in fakes instead of a server.',
    'See every test fail once.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-testing-x1', title: 'Write tests that find the bug',
      instructions: fm`
‹LoginButton› is ready and works: it shows ‹Log in›, and after a tap ‹Log out›. After another tap, it shows ‹Log in› again.

Write at least two tests with ‹testWidgets›:

- one for the start,
- one or more for the taps.

Your tests must pass with this version. We will also run them with two broken versions, and there at least one of them has to fail. (Leave ‹bug› as it is, it switches on the broken versions.)`,
      starter: fl`
// === main.dart ===
import 'package:material_ui/material_ui.dart';

int bug = 0;

void main() => runApp(const MaterialApp(home: Scaffold(backgroundColor: Color(0xFFF3EADB), body: Center(child: LoginButton()))));

class LoginButton extends StatefulWidget {
  const LoginButton({super.key});
  @override
  State<LoginButton> createState() => _LoginButtonState();
}

class _LoginButtonState extends State<LoginButton> {
  late bool loggedIn = bug == 1;

  @override
  Widget build(BuildContext context) => FilledButton(
        onPressed: () => setState(() => loggedIn = bug == 2 ? true : !loggedIn),
        child: Text(loggedIn ? 'Log out' : 'Log in'),
      );
}

// === login_button_test.dart ===
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'main.dart';

void main() {
  testWidgets('it exists', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: LoginButton()));

    expect(find.byType(LoginButton), findsOneWidget);
  });
}
`,
      solution: fl`
// === main.dart ===
import 'package:material_ui/material_ui.dart';

int bug = 0;

void main() => runApp(const MaterialApp(home: Scaffold(backgroundColor: Color(0xFFF3EADB), body: Center(child: LoginButton()))));

class LoginButton extends StatefulWidget {
  const LoginButton({super.key});
  @override
  State<LoginButton> createState() => _LoginButtonState();
}

class _LoginButtonState extends State<LoginButton> {
  late bool loggedIn = bug == 1;

  @override
  Widget build(BuildContext context) => FilledButton(
        onPressed: () => setState(() => loggedIn = bug == 2 ? true : !loggedIn),
        child: Text(loggedIn ? 'Log out' : 'Log in'),
      );
}

// === login_button_test.dart ===
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'main.dart';

void main() {
  testWidgets('it starts with Log in', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: LoginButton()));

    expect(find.text('Log in'), findsOneWidget);
  });

  testWidgets('a tap logs in, and another tap logs out', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: LoginButton()));

    await tester.tap(find.byType(LoginButton));
    await tester.pump();
    expect(find.text('Log out'), findsOneWidget);

    await tester.tap(find.byType(LoginButton));
    await tester.pump();
    expect(find.text('Log in'), findsOneWidget);
  });
}
`,
      tests: fl`
String why() => ownTests.where((x) => !x.passed).map((x) => '"\${x.name}": \${x.message}').join('\n');
check('there are at least two tests', (t) { expect(ownTests.length, greaterThanOrEqualTo(2), reason: 'Found \${ownTests.length}.'); });
check('all your tests pass with the working button', (t) { expect(why(), ''); });
check('they notice a button that starts with Log out', (t) async {
  bug = 1; await runOwnTests(t); bug = 0;
  expect(ownTests.any((x) => !x.passed), isTrue, reason: 'All your tests still pass, although the first text is wrong.');
});
check('they notice a button that cannot log out again', (t) async {
  bug = 2; await runOwnTests(t); bug = 0;
  expect(ownTests.any((x) => !x.passed), isTrue, reason: 'All your tests still pass, although the second tap does nothing.');
});
`,
      hint: 'The second bug only shows after two taps. After each tap: await tester.pump();' },
    { kind: 'flutter', id: 'fl-testing-x2', title: 'Test a page with a fake',
      instructions: fm`
‹StockPage› asks a ‹StockRepository› and shows the number of breads, or ‹Sold out›, or ‹No connection›.

Write ‹FakeStock implements StockRepository› and three tests, one for each case. Again, we will run them with broken versions of the page.`,
      starter: fl`
// === main.dart ===
import 'package:material_ui/material_ui.dart';

int bug = 0;

class StockRepository {
  Future<int> breadsLeft() async => 12;       // imagine a server here
}

void main() => runApp(MaterialApp(home: StockPage(stock: StockRepository())));

class StockPage extends StatefulWidget {
  const StockPage({super.key, required this.stock});
  final StockRepository stock;
  @override
  State<StockPage> createState() => _StockPageState();
}

class _StockPageState extends State<StockPage> {
  late final left = widget.stock.breadsLeft();

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFF3EADB),
        body: Center(
          child: FutureBuilder(
            future: left,
            builder: (context, s) {
              if (s.hasError) return Text(bug == 1 ? 'Sold out' : 'No connection');
              if (!s.hasData) return const Text('One moment…');
              return Text(s.data == 0 && bug != 2 ? 'Sold out' : '\${s.data! + (bug == 3 ? 1 : 0)} breads left');
            },
          ),
        ),
      );
}

// === stock_page_test.dart ===
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'main.dart';

void main() {
  testWidgets('it shows how many are left', (tester) async {
    await tester.pumpWidget(MaterialApp(home: StockPage(stock: StockRepository())));
    await tester.pump();

    expect(find.textContaining('breads left'), findsOneWidget);
  });
}
`,
      solution: fl`
// === main.dart ===
import 'package:material_ui/material_ui.dart';

int bug = 0;

class StockRepository {
  Future<int> breadsLeft() async => 12;       // imagine a server here
}

void main() => runApp(MaterialApp(home: StockPage(stock: StockRepository())));

class StockPage extends StatefulWidget {
  const StockPage({super.key, required this.stock});
  final StockRepository stock;
  @override
  State<StockPage> createState() => _StockPageState();
}

class _StockPageState extends State<StockPage> {
  late final left = widget.stock.breadsLeft();

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFF3EADB),
        body: Center(
          child: FutureBuilder(
            future: left,
            builder: (context, s) {
              if (s.hasError) return Text(bug == 1 ? 'Sold out' : 'No connection');
              if (!s.hasData) return const Text('One moment…');
              return Text(s.data == 0 && bug != 2 ? 'Sold out' : '\${s.data! + (bug == 3 ? 1 : 0)} breads left');
            },
          ),
        ),
      );
}

// === stock_page_test.dart ===
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'main.dart';

class FakeStock implements StockRepository {
  FakeStock(this.left);
  final int? left;

  @override
  Future<int> breadsLeft() async => left ?? (throw Exception('offline'));
}

void main() {
  Future<void> open(WidgetTester tester, int? left) async {
    await tester.pumpWidget(MaterialApp(home: StockPage(stock: FakeStock(left))));
    await tester.pump();
  }

  testWidgets('it shows how many are left', (tester) async {
    await open(tester, 3);

    expect(find.text('3 breads left'), findsOneWidget);
  });

  testWidgets('zero means sold out', (tester) async {
    await open(tester, 0);

    expect(find.text('Sold out'), findsOneWidget);
  });

  testWidgets('without a connection it says so', (tester) async {
    await open(tester, null);

    expect(find.text('No connection'), findsOneWidget);
  });
}
`,
      tests: fl`
String why() => ownTests.where((x) => !x.passed).map((x) => '"\${x.name}": \${x.message}').join('\n');
Future<bool> notice(WidgetTester t, int n) async { bug = n; await runOwnTests(t); bug = 0; return ownTests.any((x) => !x.passed); }
check('there are at least three tests, and they pass', (t) { expect(ownTests.length, greaterThanOrEqualTo(3), reason: 'Found \${ownTests.length}.'); expect(why(), ''); });
check('they use a fake', (t) { expect(RegExp(r'class \w+ (implements|extends) StockRepository').hasMatch(source), isTrue, reason: 'Write a class that implements StockRepository.'); });
check('they notice a wrong message when offline', (t) async { expect(await notice(t, 1), isTrue, reason: 'The page says Sold out without a connection, and your tests still pass.'); });
check('they notice "0 breads left"', (t) async { expect(await notice(t, 2), isTrue, reason: 'The page says 0 breads left, and your tests still pass.'); });
check('they notice a wrong number', (t) async { expect(await notice(t, 3), isTrue, reason: 'The number is one too high, and your tests still pass.'); });
`,
      hint: 'Give the fake the number in its constructor, and let null mean "throw an exception". Check exact texts, such as \'3 breads left\'.' },
    { kind: 'scenario', type: 'sort', id: 'fl-testing-x3', title: 'Which kind of test?',
      instructions: '<p>Choose the smallest kind of test that can prove it.</p>',
      buckets: ['Unit test', 'Widget test', 'Golden test', 'Integration test'],
      items: [
        { text: 'BREAD10 takes ten per cent off', bucket: 'Unit test', why: 'A rule without a screen.' },
        { text: 'The error page has a button that tries again', bucket: 'Widget test', why: 'One page, with a fake repository.' },
        { text: 'The gauge drawn with CustomPainter still looks the same', bucket: 'Golden test', why: 'Only a picture can prove that.' },
        { text: 'Log in, order, pay, and see the confirmation', bucket: 'Integration test', why: 'The most important path through the real app.' },
        { text: 'The camera plugin takes a photo on a real phone', bucket: 'Integration test', why: 'Native code does not run in a widget test.' },
        { text: 'An outbox sends each order once', bucket: 'Unit test', why: 'Pure logic with a fake server.' }
      ], hint: 'Is a screen needed? Are its pixels needed? Is a real device needed?' }
  ],
  quiz: [
    { q: 'You tapped, but expect still sees the old number. What is missing?', options: ['await tester.pump()', 'setState in the test', 'A longer timeout'], answer: 0, explain: 'In a widget test, time stands still until you pump.' },
    { q: 'pumpAndSettle runs into a timeout. A likely reason:', options: ['A CircularProgressIndicator that never stops', 'Too many widgets', 'The test has no name'], answer: 0, explain: 'It waits until nothing moves any more.' },
    { q: 'Which finder survives a new design best?', options: ['find.text(\'Order\')', 'find.byType(Column).at(3)', 'The position in the tree'], answer: 0, explain: 'Search in the way a user does.' },
    { q: 'How does a page get fake data in a test?', options: ['A fake repository is passed in through the constructor', 'The real server gets a test mode', 'The test changes private fields'], answer: 0, explain: 'That is the reward for passing in dependencies.' },
    { q: 'Why should you see a test fail once?', options: ['To know that it can notice the mistake', 'To make the report longer', 'Because Flutter requires it'], answer: 0, explain: 'A test that always passes proves nothing.' }
  ],
  project: { kind: 'decision', id: 'fl-testing-project', title: 'A test plan for the bakery app',
    instructions: '<p>You have two days to add tests to the complete bakery app (menu, basket with vouchers, checkout, orders with an outbox). There are none yet. What do you test, and what not?</p>',
    prompts: [{ label: 'Unit tests: which classes, and which rules?', rows: 4 }, { label: 'Widget tests: which pages, and which faces of them?', rows: 4 }, { label: 'Which paths get an integration test?', rows: 2 }, { label: 'What do you leave out, and why?', rows: 3 }],
    checklist: ['Money and vouchers come first.', 'Loading, error and empty are covered.', 'At most five integration tests.', 'There is an honest list of what is left out.'],
    model: '<p>Unit: Basket (adding, removing, total, vouchers, never below zero), Outbox (sends once, survives a restart), Bread.fromJson (whole and decimal prices, missing fields). Widget: the menu with its four faces, the checkout with wrong input and a double tap, the basket when it is empty. Integration: order as a guest from start to end, and an order without a connection that is sent later. Left out: golden tests, because the design still changes, and the settings page, because a mistake there does little harm.</p>',
    hint: 'Where would a mistake cost money or trust? Start there.' }
});

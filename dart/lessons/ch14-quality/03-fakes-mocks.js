window.LESSONS.push({
  id: 'fakes-mocks',
  title: 'Fakes and Mocks',
  summary: 'Stand-ins for everything that is slow, expensive or unpredictable.',
  sections: [
    {
      heading: 'The problem',
      html: `
        <p>A function buys a ticket: it asks a server, takes money and sends an e-mail. Nobody wants that in a test. So the test needs <b>stand-ins</b>. For this to work, the class must not create its helpers itself, but get them from outside.</p>
        <p>In Dart, every class can be implemented (lesson 4.7), so you do not even need an interface of your own.</p>`,
      examples: [
        { code: dt`
abstract interface class Payment {
  Future<bool> pay(int cents);
}

class TicketShop(final Payment payment) {
  Future<String> buy(String city, int cents) async =>
      await payment.pay(cents) ? 'ticket to $city' : 'declined';
}

class AlwaysYes implements Payment {
  Future<bool> pay(int cents) async => true;
}

void main() async {
  print(await TicketShop(AlwaysYes()).buy('Oslo', 4000));
}` }
      ]
    },
    {
      heading: 'A fake',
      html: `
        <p>A <b>fake</b> really works, only more simply: a list instead of a database, a variable instead of a bank. You write it once and use it in many tests.</p>`,
      examples: [
        { code: dt`
import 'package:test/test.dart';

abstract interface class Payment {
  Future<bool> pay(int cents);
}

class FakePayment implements Payment {
  int balance;
  final payments = <int>[];
  FakePayment(this.balance);

  Future<bool> pay(int cents) async {
    if (cents > balance) return false;
    balance -= cents;
    payments.add(cents);
    return true;
  }
}

class TicketShop(final Payment payment) {
  Future<String> buy(String city, int cents) async =>
      await payment.pay(cents) ? 'ticket to $city' : 'declined';
}

void main() {
  test('two tickets, but money for one', () async {
    final bank = FakePayment(5000);
    final shop = TicketShop(bank);
    expect(await shop.buy('Oslo', 4000), 'ticket to Oslo');
    expect(await shop.buy('Voss', 2500), 'declined');
    expect(bank.payments, [4000]);
  });
}` }
      ]
    },
    {
      heading: 'A mock',
      html: `
        <p>A <b>mock</b> does nothing by itself. You tell it before each test what to answer, and afterwards you ask which calls came. The packages <code>mocktail</code> and <code>mockito</code> provide this.</p>`,
      examples: [
        { noRun: true, code: dt`
import 'package:mocktail/mocktail.dart';
import 'package:test/test.dart';

class MockPayment extends Mock implements Payment {}

void main() {
  test('pays exactly once', () async {
    final payment = MockPayment();
    when(() => payment.pay(any())).thenAnswer((_) async => true);

    await TicketShop(payment).buy('Oslo', 4000);

    verify(() => payment.pay(4000)).called(1);
    verifyNoMoreInteractions(payment);
  });
}` }
      ]
    },
    {
      heading: 'Stand-ins for the network',
      html: `
        <p>The package <code>http</code> brings a <code>MockClient</code>. You give it a function that answers every request. So you can test cases that hardly ever happen with a real server.</p>`,
      examples: [
        { code: dt`
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:test/test.dart';

Future<String> status(http.Client client) async {
  final r = await client.get(Uri.https('station.example', '/status'));
  return r.statusCode == 200 ? r.body : 'server is ill (\${r.statusCode})';
}

void main() {
  test('all is well', () async {
    expect(await status(MockClient((r) async => http.Response('on time', 200))), 'on time');
  });
  test('a sick server', () async {
    expect(await status(MockClient((r) async => http.Response('', 503))), contains('503'));
  });
}` }
      ]
    },
    {
      heading: 'Which one?',
      html: `
        <p>Prefer the real thing, if it is fast and always the same. Otherwise a fake. A mock when it really matters <b>that</b> something is called, such as "sends exactly one e-mail". Tests full of mocks often check only that the code is written the way it is written. Then every change breaks them.</p>`,
      tip: 'If a class is hard to test, that is often a hint: it does too much, or creates its helpers itself.'
    }
  ],
  exercises: [
    {
      id: 'fm-inject',
      title: 'Let the helpers in',
      instructions: `<p><code>Greeter</code> creates its <code>Mailer</code> itself. Rebuild it so that the <code>Mailer</code> is handed over in the constructor, and write a <code>FakeMailer</code> that collects all messages in a list <code>sent</code>.</p>`,
      starter: dt`
class Mailer {
  void send(String to, String text) => throw StateError('no real mails here');
}

class Greeter {
  final _mailer = Mailer();
  void welcome(String name) => _mailer.send(name, 'Welcome, $name!');
}

void main() {
}`,
      hint: 'class Greeter(final Mailer mailer) { … } and class FakeMailer implements Mailer { final sent = <String>[]; … sent.add(text) }',
      solution: dt`
class Mailer {
  void send(String to, String text) => throw StateError('no real mails here');
}

class FakeMailer implements Mailer {
  final sent = <String>[];
  @override
  void send(String to, String text) => sent.add(text);
}

class Greeter(final Mailer mailer) {
  void welcome(String name) => mailer.send(name, 'Welcome, $name!');
}

void main() {
  final mailer = FakeMailer();
  Greeter(mailer).welcome('Ada');
  print(mailer.sent);
}`,
      tests: dt`
test('goes to the fake', () { final m = FakeMailer(); Greeter(m)..welcome('Ada')..welcome('Ben'); expect(m.sent, ['Welcome, Ada!', 'Welcome, Ben!']); });
test('two do not disturb each other', () { final a = FakeMailer(), b = FakeMailer(); Greeter(a).welcome('Kim'); expect(b.sent, []); });`
    },
    {
      id: 'fm-client',
      title: 'Test the difficult cases',
      instructions: `<p>Complete <code>delay(http.Client client)</code>: ask <code>https://station.example/delay</code>. For 200 with a number in the body, return the number. For everything else, including a <code>ClientException</code>, return <code>null</code>.</p>`,
      starter: dt`
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

Future<int?> delay(http.Client client) async {
  final r = await client.get(Uri.https('station.example', '/delay'));
  return int.parse(r.body);
}

void main() async {
  print(await delay(MockClient((r) async => http.Response('5', 200))));
}`,
      hint: 'try { … if (r.statusCode != 200) return null; return int.tryParse(r.body); } on http.ClientException { return null; }',
      solution: dt`
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

Future<int?> delay(http.Client client) async {
  try {
    final r = await client.get(Uri.https('station.example', '/delay'));
    return r.statusCode == 200 ? int.tryParse(r.body) : null;
  } on http.ClientException {
    return null;
  }
}

void main() async {
  print(await delay(MockClient((r) async => http.Response('5', 200))));
}`,
      tests: dt`
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
Future<int?> ask(String body, int code) => delay(MockClient((r) async => http.Response(body, code)));
test('good and bad answers', () async { expect(await ask('5', 200), 5); expect(await ask('late', 200), null); expect(await ask('5', 500), null); });
test('no connection', () async { expect(await delay(MockClient((r) async => throw http.ClientException('cable'))), null); });`
    }
  ],
  quiz: [
    { q: 'What does a class need so that a stand-in can be used?', options: ['A <code>static</code> method', 'It must get its helpers from outside', '<code>@visibleForTesting</code> everywhere', 'A <code>Completer</code>'], answer: 1, explain: 'Usually through the constructor.' },
    { q: 'What is the difference between a fake and a mock?', options: ['None', 'A fake really works in a simple way, a mock answers what you tell it and records the calls', 'A mock is faster', 'A fake is generated'], answer: 1, explain: 'Fakes check results, mocks check calls.' },
    { q: 'When is a mock the right choice?', options: ['Always', 'When it matters that something is called, and how often', 'For lists and maps', 'For calculations'], answer: 1, explain: '"Sends exactly one e-mail."' },
    { q: 'What is <code>MockClient</code> good for?', options: ['For real requests', 'For answering requests in a test, also with errors', 'For speed', 'For the browser only'], answer: 1, explain: 'So you can test the 503 without breaking a server.' }
  ]
});

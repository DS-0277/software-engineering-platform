window.LESSONS.push({
  id: 'fl-data',
  title: 'Data from a server',
  summary: 'Fetching JSON with http and Dio, turning it into typed Dart objects, FutureBuilder and StreamBuilder, designing the loading, empty and error screens, timeouts and retries, loading page by page, and where Firebase fits in.',
  sections: [
    { heading: 'The problem', html: fm`
On your desk the menu loads in a blink. In a train tunnel it takes nine seconds, or never arrives. The server sends an empty list on Mondays. One day a price comes as ‹5› instead of ‹5.0›, and the app crashes.

Fetching data is two lines of code. The other ninety per cent of the work is everything that can happen in between, and showing it to the user in a friendly way.` },
    { heading: 'How it works', html: fm`
**1. Ask.** The package ‹http› is small and official:

~~~
final reply = await client.get(Uri.parse('https://api.bakery.example/breads'));
if (reply.statusCode != 200) throw Exception('The server said \${reply.statusCode}');
~~~

A reply with 404 or 500 is **not** an error for ‹http›: you have to check the code yourself. No connection at all is an exception.

**2. Translate.** The body is text. ‹jsonDecode› makes maps and lists of it, and a factory turns those into your own class:

~~~
class Bread {
  const Bread({required this.id, required this.name, required this.price});
  factory Bread.fromJson(Map<String, dynamic> j) =>
      Bread(id: j['id'] as int, name: j['name'] as String, price: (j['price'] as num).toDouble());
  final int id;
  final String name;
  final double price;
}
~~~

Note ‹as num›: JSON does not know the difference between ‹5› and ‹5.0›. The Dart course covers [[json|JSON]] and [[codegen|generating this code]] in detail.

**3. Show.** ‹FutureBuilder› draws according to the state of a [[futures|Future]]:

~~~
FutureBuilder(
  future: _breads,                    // a field, set in initState!
  builder: (context, snapshot) {
    if (snapshot.hasError) return ErrorView(onRetry: _load);
    if (!snapshot.hasData) return const CircularProgressIndicator();
    return BreadList(snapshot.data!);
  },
)
~~~

‹StreamBuilder› does the same for a [[reading-streams|Stream]], such as a live order status.

**Every screen with data has four faces**: loading, error, empty and full. Design all four.

**Dio** is the larger alternative. It throws for bad status codes, and has timeouts, cancelling, upload progress and **interceptors**: code that runs for each request, for example to add a login token and to renew it when the server says 401.` },
    { heading: 'Under the hood', html: fm`
Why must the Future be a field? Because ‹build› runs often. ‹FutureBuilder(future: fetchBreads(), …)› starts a new request at each rebuild: the keyboard opens and you ask again. The builder compares the Future with the previous one. Same object: keep the result. New object: start again with "loading".

‹await› does not block the app. The network runs outside of your Dart code, and the event loop goes on drawing pictures in the meantime ([[event-loop|the event loop]]). ‹jsonDecode› of a very large text does block, because it is work for the processor. From a few hundred kilobytes on, move it to another isolate: ‹await compute(parseBreads, reply.body)›. See [[isolate-run|Isolate.run]].

On the web, the browser makes the request, and the rules of the browser apply: the server must allow your site with **CORS** headers. An app that works on Android and fails in Chrome with "XMLHttpRequest error" nearly always lacks that permission. It has to be repaired on the server, not in Flutter. More about it in lesson [[#httpclients|19.1]].` },
    { heading: 'Worked example', html: fm`
A page with all four faces. The server is a stand-in from ‹package:http/testing.dart›, so that you can choose what it answers. ‹BreadApi› does not know the difference: it gets a ‹Client›, and does the same work as with a real server.

Look at the ‹timeout›, and at the messages. They tell the user what to do, not what the exception is called.` },
    { heading: 'In real tools', html: fm`
- **json_serializable** and **freezed** write ‹fromJson›, ‹toJson›, ‹==› and ‹copyWith› for you.
- **retrofit** (on top of Dio) and **openapi_generator** make a whole client from a description of the API.
- **graphql_flutter** and **ferry** speak GraphQL (lesson [[#graphqltrpc|19.3]]), and **grpc** speaks gRPC (lesson [[#grpcqueues|19.4]]).
- **Firebase** and **Supabase** give you a database, login and push messages without your own server, with official Flutter packages. They deserve a course of their own.
- DevTools has a **Network** tab with every request, its headers and its timing.` },
    { heading: 'Common mistakes', html: fm`
- **The request inside ‹build›**, directly in ‹future:›.
- **‹setState(() => news = fetchNews())›.** The arrow returns the Future, and Flutter refuses that. Use braces: ‹setState(() { news = fetchNews(); })›.
- **No error screen**, only a circle that turns forever.
- **‹as double›** for a number that may be whole. Use ‹(x as num).toDouble()›.
- **Showing ‹$error› to users.** "SocketException: Failed host lookup" helps nobody. "No connection. Check your internet and try again" does.
- **No timeout.** Without one, a request may hang for minutes.
- **Secret keys in the app.** Anyone can take an app apart. Secrets stay on your server.
- **‹http://localhost›** on an Android emulator. There, your computer is called ‹10.0.2.2›.` },
    { heading: 'Best practices', html: fm`
- One class talks to the server. Widgets never see a URL.
- Translate at the border: JSON comes in, your own classes go on. The rest of the app never sees a ‹Map<String, dynamic>›.
- Give the class its ‹Client› from outside. Then a test can pass in a fake one.
- Repeat only what is safe to repeat: reading, yes. Paying, only with an idempotency key (lesson [[#httpclients|19.1]]).
- Show old data while new data loads. An empty screen feels slower than yesterday's list.` }
  ],
  phones: [{
    id: 'fl-data-faces', title: 'A page with four faces',
    brief: 'The buttons at the bottom decide what the server answers. Try all four, and press <b>Try again</b> after an error.',
    code: fl`
import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';

// ---- the data
class Bread {
  const Bread({required this.name, required this.price});
  factory Bread.fromJson(Map<String, dynamic> j) => Bread(name: j['name'] as String, price: (j['price'] as num).toDouble());
  final String name;
  final double price;
}

class BreadApi {
  BreadApi(this.client);
  final http.Client client;

  Future<List<Bread>> all() async {
    final reply = await client.get(Uri.parse('https://api.bakery.example/breads')).timeout(const Duration(seconds: 3));
    if (reply.statusCode != 200) throw http.ClientException('status \${reply.statusCode}');
    final list = jsonDecode(reply.body) as List<dynamic>;
    return [for (final j in list) Bread.fromJson(j as Map<String, dynamic>)];
  }
}

// ---- a pretend server
var answer = 'full';
final fakeServer = MockClient((request) async {
  await Future<void>.delayed(Duration(seconds: answer == 'slow' ? 10 : 1));
  return switch (answer) {
    'empty' => http.Response('[]', 200),
    'broken' => http.Response('oven on fire', 500),
    _ => http.Response('[{"name": "Rye", "price": 5}, {"name": "Spelt", "price": 5.6}, {"name": "Corn", "price": 4.2}]', 200),
  };
});

// ---- the page
void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB))),
      home: BreadPage(api: BreadApi(fakeServer)),
    ));

class BreadPage extends StatefulWidget {
  const BreadPage({super.key, required this.api});
  final BreadApi api;
  @override
  State<BreadPage> createState() => _BreadPageState();
}

class _BreadPageState extends State<BreadPage> {
  late Future<List<Bread>> breads = widget.api.all();      // a field, not in build

  void load() => setState(() { breads = widget.api.all(); });     // braces: setState may not return a Future

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Breads')),
      body: FutureBuilder(
        future: breads,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) return const Center(child: CircularProgressIndicator());
          if (snapshot.hasError) {
            final text = snapshot.error is TimeoutException ? 'This takes too long. Is your connection all right?' : 'We cannot reach the bakery right now.';
            return Message(icon: Icons.cloud_off, text: text, onRetry: load);
          }
          final list = snapshot.data!;
          if (list.isEmpty) return const Message(icon: Icons.bedtime, text: 'The oven is still cold. Come back at 7.');
          return ListView(children: [for (final b in list) ListTile(title: Text(b.name), trailing: Text('€\${b.price.toStringAsFixed(2)}'))]);
        },
      ),
      bottomNavigationBar: Row(
        mainAxisAlignment: .center,
        children: [
          for (final a in ['full', 'empty', 'broken', 'slow'])
            TextButton(onPressed: () { answer = a; load(); }, child: Text(a)),
        ],
      ),
    );
  }
}

class Message extends StatelessWidget {
  const Message({super.key, required this.icon, required this.text, this.onRetry});
  final IconData icon;
  final String text;
  final VoidCallback? onRetry;

  @override
  Widget build(BuildContext context) => Center(
        child: Column(
          mainAxisSize: .min,
          spacing: 12,
          children: [
            Icon(icon, size: 64),
            Text(text),
            if (onRetry != null) FilledButton(onPressed: onRetry, child: const Text('Try again')),
          ],
        ),
      );
}
`,
    tryit: ['Change <code>(j[\'price\'] as num).toDouble()</code> to <code>j[\'price\'] as double</code>. In this browser it still works, because the web has only one kind of number. On a phone, the 5 would crash.', 'Move the request into <code>future: widget.api.all()</code> and switch between the answers a few times.']
  }],
  recap: [
    'Check the status code yourself with http, or use Dio, which throws.',
    'Translate JSON into your own classes at the border of the app.',
    'The Future for a FutureBuilder is a field, never a call inside build.',
    'Every page with data has four faces: loading, error, empty, full.',
    'Always set a timeout, and give users a message they can act on.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-data-x1', title: 'From JSON to objects',
      instructions: fm`
Write the client for the orders of the bakery. The reply looks like this:

~~~
[{"id": 7, "customer": {"name": "Sokha"}, "total": 12, "note": null}, ...]
~~~

- ‹Order.fromJson› fills ‹id›, ‹customer› (the name), ‹total› (a ‹double›, although JSON may say ‹12›) and ‹note› (may be ‹null›, or missing).
- ‹OrderApi.byId(7)› asks for ‹https://api.bakery.example/orders/7›. With status 404 it returns ‹null›. With any other status except 200 it throws an ‹http.ClientException›.`,
      starter: fl`
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';

class Order {
  const Order({required this.id, required this.customer, required this.total, this.note});
  factory Order.fromJson(Map<String, dynamic> j) => const Order(id: 0, customer: '', total: 0);

  final int id;
  final String customer;
  final double total;
  final String? note;
}

class OrderApi {
  OrderApi(this.client);
  final http.Client client;

  Future<Order?> byId(int id) async => null;
}

void main() => runApp(const MaterialApp(home: Scaffold(backgroundColor: Color(0xFFF3EADB), body: Center(child: Text('Press Check')))));
`,
      solution: fl`
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';

class Order {
  const Order({required this.id, required this.customer, required this.total, this.note});
  factory Order.fromJson(Map<String, dynamic> j) => Order(
        id: j['id'] as int,
        customer: (j['customer'] as Map<String, dynamic>)['name'] as String,
        total: (j['total'] as num).toDouble(),
        note: j['note'] as String?,
      );

  final int id;
  final String customer;
  final double total;
  final String? note;
}

class OrderApi {
  OrderApi(this.client);
  final http.Client client;

  Future<Order?> byId(int id) async {
    final reply = await client.get(Uri.parse('https://api.bakery.example/orders/$id'));
    if (reply.statusCode == 404) return null;
    if (reply.statusCode != 200) throw http.ClientException('status \${reply.statusCode}');
    return Order.fromJson(jsonDecode(reply.body) as Map<String, dynamic>);
  }
}

void main() => runApp(const MaterialApp(home: Scaffold(backgroundColor: Color(0xFFF3EADB), body: Center(child: Text('Press Check')))));
`,
      tests: fl`
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
check('fromJson reads all fields', (t) {
  final o = Order.fromJson({'id': 7, 'customer': {'name': 'Sokha'}, 'total': 12, 'note': 'No nuts'});
  expect(o.id, 7); expect(o.customer, 'Sokha'); expect(o.total, 12.0); expect(o.note, 'No nuts');
});
check('the note may be null or missing', (t) {
  expect(Order.fromJson({'id': 1, 'customer': {'name': 'A'}, 'total': 1.5, 'note': null}).note, isNull);
  expect(Order.fromJson({'id': 1, 'customer': {'name': 'A'}, 'total': 1.5}).total, 1.5);
});
check('byId asks for the right address', (t) async {
  Uri? asked;
  final api = OrderApi(MockClient((r) async { asked = r.url; return http.Response('{"id": 7, "customer": {"name": "Dara"}, "total": 9.5}', 200); }));
  final o = await api.byId(7);
  expect('$asked', 'https://api.bakery.example/orders/7'); expect(o?.customer, 'Dara');
});
check('404 gives null, 500 throws', (t) async {
  expect(await OrderApi(MockClient((_) async => http.Response('', 404))).byId(1), isNull);
  Object? error;
  try { await OrderApi(MockClient((_) async => http.Response('', 500))).byId(1); } catch (e) { error = e; }
  expect(error, isA<http.ClientException>());
});
`,
      hint: 'j[\'customer\'] is a map itself: (j[\'customer\'] as Map<String, dynamic>)[\'name\'] as String. A missing key gives null.' },
    { kind: 'flutter', id: 'fl-data-x2', title: 'Stop asking again and again',
      instructions: fm`
This page asks the server again at every tap on the plus button, because the request starts in ‹build›. Repair it, and add the missing faces:

- ‹fetchNews› is called once, when the page opens,
- an error shows ‹No news today› and a button ‹Try again›, which asks again,
- the plus button still counts.`,
      starter: fl`
${flApp('NewsPage()', 'teal')}

int calls = 0;
bool broken = false;
Future<String> fetchNews() async {
  calls++;
  await Future<void>.delayed(const Duration(milliseconds: 200));
  if (broken) throw Exception('500');
  return 'Free coffee on Friday';
}

class NewsPage extends StatefulWidget {
  const NewsPage({super.key});
  @override
  State<NewsPage> createState() => _NewsPageState();
}

class _NewsPageState extends State<NewsPage> {
  int likes = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: .min,
          children: [
            FutureBuilder(
              future: fetchNews(),
              builder: (context, snapshot) => Text(snapshot.data ?? 'Loading…'),
            ),
            Text('$likes likes'),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(onPressed: () => setState(() => likes++), child: const Icon(Icons.add)),
    );
  }
}
`,
      solution: fl`
${flApp('NewsPage()', 'teal')}

int calls = 0;
bool broken = false;
Future<String> fetchNews() async {
  calls++;
  await Future<void>.delayed(const Duration(milliseconds: 200));
  if (broken) throw Exception('500');
  return 'Free coffee on Friday';
}

class NewsPage extends StatefulWidget {
  const NewsPage({super.key});
  @override
  State<NewsPage> createState() => _NewsPageState();
}

class _NewsPageState extends State<NewsPage> {
  int likes = 0;
  late Future<String> news = fetchNews();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: .min,
          children: [
            FutureBuilder(
              future: news,
              builder: (context, snapshot) {
                if (snapshot.connectionState != ConnectionState.done) return const Text('Loading…');
                if (snapshot.hasError) {
                  return Column(
                    children: [
                      const Text('No news today'),
                      TextButton(onPressed: () => setState(() { news = fetchNews(); }), child: const Text('Try again')),
                    ],
                  );
                }
                return Text(snapshot.data!);
              },
            ),
            Text('$likes likes'),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(onPressed: () => setState(() => likes++), child: const Icon(Icons.add)),
    );
  }
}
`,
      tests: fl`
Future<void> open(WidgetTester t) async { calls = 0; await t.pumpWidget(const MaterialApp(home: NewsPage())); await t.pump(const Duration(milliseconds: 350)); }
check('tapping plus does not ask again', (t) async {
  broken = false; await open(t);
  expect(find.text('Free coffee on Friday'), findsOneWidget);
  for (var i = 0; i < 3; i++) { await t.tap(find.byIcon(Icons.add)); }
  await t.pump(const Duration(milliseconds: 300));
  expect(find.text('3 likes'), findsOneWidget); expect(calls, 1, reason: 'fetchNews was called $calls times.');
});
check('an error shows a message and a button', (t) async {
  broken = true; await open(t);
  expect(find.text('No news today'), findsOneWidget); expect(find.text('Try again'), findsOneWidget);
});
check('Try again asks again', (t) async {
  broken = false; await t.tap(find.text('Try again')); await t.pump(const Duration(milliseconds: 350));
  expect(find.text('Free coffee on Friday'), findsOneWidget); expect(calls, 2);
});
`,
      hint: 'late Future<String> news = fetchNews(); as a field. "Try again" replaces that field inside setState, with braces: setState(() { news = fetchNews(); }).' }
  ],
  quiz: [
    { q: 'package:http gets a reply with status 500. What does it do?', options: ['It returns the reply: you must check the code', 'It throws an exception', 'It tries again'], answer: 0, explain: 'Dio does throw. That is one of the differences.' },
    { q: 'Why is the Future a field of the State?', options: ['build runs often and would send a new request each time', 'Futures are not allowed in build', 'It saves memory'], answer: 0, explain: 'FutureBuilder starts again whenever it gets another Future object.' },
    { q: 'The price can be 5 or 5.5 in JSON. You write:', options: ['(j[\'price\'] as num).toDouble()', 'j[\'price\'] as double', 'double.parse(j[\'price\'])'], answer: 0, explain: 'num covers both int and double.' },
    { q: 'It works on Android, but in Chrome you get "XMLHttpRequest error". Most likely:', options: ['The server does not allow your site (CORS)', 'Flutter web has no http', 'The JSON is wrong'], answer: 0, explain: 'Browsers ask the server for permission. Repair it on the server.' },
    { q: 'Which four faces does a page with data have?', options: ['Loading, error, empty, full', 'Light, dark, small, large', 'Get, post, put, delete'], answer: 0, explain: 'The empty one is the one people forget.' }
  ],
  project: { kind: 'flutter', id: 'fl-data-project', title: 'Page by page',
    instructions: fm`
The server has 45 reviews and sends 20 at a time. Build a list that loads the next page when the user gets near the end.

- ‹fetchPage(0)› gives the first 20, ‹fetchPage(1)› the next, and so on. A page with fewer than 20 reviews is the last one.
- While a page is loading, a ‹CircularProgressIndicator› stands below the list.
- No page is asked for twice, and nothing is asked for after the last one.
- At the end of the list stands ‹That was all of them›.`,
    starter: fl`
${flApp('ReviewsPage()', 'indigo')}

final asked = <int>[];
Future<List<String>> fetchPage(int page) async {
  asked.add(page);
  await Future<void>.delayed(const Duration(milliseconds: 150));
  return [for (var i = page * 20; i < 45 && i < page * 20 + 20; i++) 'Review \${i + 1}'];
}

class ReviewsPage extends StatefulWidget {
  const ReviewsPage({super.key});
  @override
  State<ReviewsPage> createState() => _ReviewsPageState();
}

class _ReviewsPageState extends State<ReviewsPage> {
  @override
  Widget build(BuildContext context) => const Scaffold(body: Placeholder());
}
`,
    solution: fl`
${flApp('ReviewsPage()', 'indigo')}

final asked = <int>[];
Future<List<String>> fetchPage(int page) async {
  asked.add(page);
  await Future<void>.delayed(const Duration(milliseconds: 150));
  return [for (var i = page * 20; i < 45 && i < page * 20 + 20; i++) 'Review \${i + 1}'];
}

class ReviewsPage extends StatefulWidget {
  const ReviewsPage({super.key});
  @override
  State<ReviewsPage> createState() => _ReviewsPageState();
}

class _ReviewsPageState extends State<ReviewsPage> {
  final reviews = <String>[];
  int page = 0;
  bool loading = false;
  bool done = false;

  Future<void> loadMore() async {
    if (loading || done) return;
    loading = true;
    final more = await fetchPage(page);
    if (!mounted) return;
    setState(() {
      reviews.addAll(more);
      page++;
      loading = false;
      done = more.length < 20;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: ListView.builder(
        itemCount: reviews.length + 1,
        itemBuilder: (context, i) {
          if (i < reviews.length) return ListTile(title: Text(reviews[i]));
          if (done) return const ListTile(title: Text('That was all of them'));
          loadMore();                                // the end came into view
          return const Center(child: Padding(padding: EdgeInsets.all(16), child: CircularProgressIndicator()));
        },
      ),
    );
  }
}
`,
    tests: fl`
Future<void> toEnd(WidgetTester t) async {
  final p = Scrollable.of(t.element(find.byType(ListTile).first)).position;
  for (var i = 0; i < 2; i++) { p.jumpTo(p.maxScrollExtent); await t.pump(const Duration(milliseconds: 30)); }
}
check('the first page loads by itself, once', (t) async {
  await t.pump(const Duration(milliseconds: 400));
  expect(find.text('Review 1'), findsOneWidget); expect(asked, [0], reason: 'Pages asked for: $asked');
});
check('scrolling down loads the next page', (t) async {
  await toEnd(t);
  expect(find.byType(CircularProgressIndicator), findsOneWidget);
  await t.pump(const Duration(milliseconds: 300));
  expect(asked, [0, 1], reason: 'Pages asked for: $asked');
});
check('the last page ends the list', (t) async {
  await toEnd(t); await t.pump(const Duration(milliseconds: 300)); await toEnd(t); await t.pump(const Duration(milliseconds: 300));
  expect(find.text('Review 45'), findsOneWidget); expect(find.text('That was all of them'), findsOneWidget);
  expect(asked, [0, 1, 2], reason: 'Pages asked for: $asked');
});
check('no errors', (t) async { expect(firstError, isNull); });
`,
    hint: 'itemCount: reviews.length + 1. When the builder is asked for that extra row, the user is near the end: start loading there. Two bools, loading and done, prevent double requests.' }
});

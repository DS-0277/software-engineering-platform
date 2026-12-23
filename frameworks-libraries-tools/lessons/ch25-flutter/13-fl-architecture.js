window.LESSONS.push({
  id: 'fl-architecture',
  title: 'Architecture: views, view models, repositories',
  summary: 'The layers that the Flutter team recommends for real apps: views and view models in the UI layer, repositories and services in the data layer, passing dependencies in through constructors, folders that grow with the app, and when all of this is too much.',
  sections: [
    { heading: 'The problem', html: fm`
After three months, the ‹_OrderPageState› has 900 lines. It fetches data, checks a voucher, formats prices, saves the basket and draws the page. Nobody dares to change it. You cannot test the voucher without starting a whole screen. And when the web version needs the same basket, all of it is copied.

The code works. What it lacks are places: a place where each kind of work belongs, so that you know where to look and what you may change.` },
    { heading: 'How it works', html: fm`
The Flutter documentation recommends an architecture with two layers, and each layer has two kinds of classes:

<table><tr><th>Layer</th><th>Class</th><th>Its job</th><th>Must not</th></tr><tr><td rowspan="2">**UI**</td><td>**View**</td><td>Widgets. Shows the state, passes on taps</td><td>decide, fetch or save</td></tr><tr><td>**View model**</td><td>The state of one screen, and the actions of that screen</td><td>know any widget</td></tr><tr><td rowspan="2">**Data**</td><td>**Repository**</td><td>The one source of truth for a subject, such as the basket. Combines, keeps and refreshes data</td><td>know screens</td></tr><tr><td>**Service**</td><td>Talks to one thing outside: an API, a database, the camera</td><td>keep state</td></tr></table>

**Two directions.** Data flows up: service, repository, view model, view. Taps flow down in the opposite direction. A view never calls a service directly.

**Dependencies come in from outside.** A view model does not create its repository. It gets one in its constructor:

~~~
class OrderViewModel extends ChangeNotifier {
  OrderViewModel(this._orders);
  final OrderRepository _orders;
  // …
}
~~~

At the top of the app, everything is put together once, for example with ‹MultiProvider› or with Riverpod providers. In a test you pass in a fake repository. This is **dependency injection**, and it is nothing more than that.

**You know this already.** It is the same idea as the routers, controllers, services and repositories of a backend in [[#layouts|Chapter 16]]. Only the outermost layer is different: a screen instead of HTTP.` },
    { heading: 'Under the hood', html: fm`
**Why a repository between the view model and the API?** Because "where does the data come from" is a decision that changes. Today from the server, tomorrow first from the phone and then from the server. The repository hides this. The view model asks for ‹breads()› and does not know more. It is also the place where the shape of the API (a ‹BreadDto› with odd names) is turned into the shape that your app wants.

**Results instead of exceptions.** A thrown exception is not visible in the type of a method, so it is easily forgotten. Many teams let repositories return a sealed class:

~~~
sealed class Result<T> { const Result(); }
final class Ok<T> extends Result<T> { const Ok(this.value); final T value; }
final class Failed<T> extends Result<T> { const Failed(this.message); final String message; }
~~~

A [[switch|switch]] over it forces the view model to think about both cases.

**A domain layer** with "use cases" can stand between the two layers. It is optional. Add one when the same rule is needed by several view models, or when a view model combines many repositories. Not before.` },
    { heading: 'Worked example', html: fm`
A small app in five files (the lines with ‹===› separate them, as the editor of this course does). Read it from the bottom of the stack upwards: ‹service›, ‹repository›, ‹view_model›, ‹view›, and ‹main›, which connects them.

Notice what each file imports. ‹repository.dart› does not know Flutter at all. ‹view_model.dart› only knows ‹foundation.dart›, for the ‹ChangeNotifier›.` },
    { heading: 'In real tools', html: fm`
A folder structure that works for most apps, with features on top and shared things below:

~~~
lib/
  main.dart
  ui/
    core/          theme, shared widgets
    menu/          menu_view.dart, menu_view_model.dart
    basket/        basket_view.dart, basket_view_model.dart
  data/
    repositories/  basket_repository.dart
    services/      bakery_api.dart
  domain/models/   bread.dart, order.dart
test/              the same folders again
~~~

- The [architecture guide](https://docs.flutter.dev/app-architecture) of Flutter describes this with a complete example app, the **Compass** app.
- **get_it** and **injectable** hand out dependencies without a context. ‹provider› and Riverpod can do it too, so you rarely need both.
- In very large apps each feature becomes its own package in a workspace. Then the compiler guards the borders.` },
    { heading: 'Common mistakes', html: fm`
- **All layers for an app of three pages.** Six files for one button. Start with a view and a view model, and split when it hurts.
- **A ‹BuildContext› in a view model.** Then it depends on widgets, and you cannot test it alone. Let it change its state, and let the view show the message.
- **A repository that only passes on calls**, one for each table. A repository is about a subject, not about a table.
- **Layers by kind on top** (‹/models›, ‹/screens›, ‹/controllers›), so that each change touches five distant folders.
- **Two sources of truth**: the basket in the view model and again in the repository.` },
    { heading: 'Best practices', html: fm`
- When you write something, ask: would this line still make sense with a voice assistant instead of a screen? Then it does not belong in a view.
- One view model per screen, with the same name.
- Models never change: ‹final› fields, ‹copyWith›, equality ([[static-equality|Dart course]]).
- Interfaces for repositories pay off as soon as you have a test, or a second source.
- Write down the rules in the README, with one example feature that everybody can copy.` }
  ],
  phones: [{
    id: 'fl-architecture-app', title: 'Five files, two layers',
    brief: 'Search in the menu. Then change something in one file, and ask yourself which other files had to know about it.',
    code: fl`
// === main.dart ===
import 'package:material_ui/material_ui.dart';
import 'repository.dart';
import 'service.dart';
import 'view.dart';
import 'view_model.dart';

void main() {
  final repository = BreadRepository(BakeryApi());      // put together once, here
  runApp(MaterialApp(
    theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
    home: MenuView(model: MenuViewModel(repository)),
  ));
}

// === service.dart ===
/// Talks to the server. Knows its odd field names, and keeps nothing.
class BakeryApi {
  Future<List<Map<String, dynamic>>> getBreads() async {
    await Future<void>.delayed(const Duration(milliseconds: 600));
    return [
      {'brd_nm': 'Rye', 'prc_ct': 480},
      {'brd_nm': 'Spelt', 'prc_ct': 560},
      {'brd_nm': 'Corn', 'prc_ct': 420},
      {'brd_nm': 'Sourdough', 'prc_ct': 620},
    ];
  }
}

// === repository.dart ===
import 'service.dart';

class Bread {
  const Bread({required this.name, required this.price});
  final String name;
  final double price;
}

/// The one source of truth for breads. Translates, and remembers.
class BreadRepository {
  BreadRepository(this._api);
  final BakeryApi _api;
  List<Bread>? _cache;

  Future<List<Bread>> all() async => _cache ??= [
        for (final j in await _api.getBreads())
          Bread(name: j['brd_nm'] as String, price: (j['prc_ct'] as int) / 100),
      ];
}

// === view_model.dart ===
import 'package:flutter/foundation.dart';
import 'repository.dart';

/// The state and the actions of the menu screen. No widgets in here.
class MenuViewModel extends ChangeNotifier {
  MenuViewModel(this._breads) { _load(); }
  final BreadRepository _breads;

  List<Bread> _all = [];
  String _search = '';
  bool loading = true;

  List<Bread> get shown => [for (final b in _all) if (b.name.toLowerCase().contains(_search)) b];

  void search(String text) {
    _search = text.toLowerCase();
    notifyListeners();
  }

  Future<void> _load() async {
    _all = await _breads.all();
    loading = false;
    notifyListeners();
  }
}

// === view.dart ===
import 'package:material_ui/material_ui.dart';
import 'view_model.dart';

/// Only shows the state and passes on what the user does.
class MenuView extends StatelessWidget {
  const MenuView({super.key, required this.model});
  final MenuViewModel model;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Menu')),
        body: ListenableBuilder(
          listenable: model,
          builder: (context, _) => Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: TextField(onChanged: model.search, decoration: const InputDecoration(prefixIcon: Icon(Icons.search), hintText: 'Search')),
              ),
              if (model.loading) const CircularProgressIndicator(),
              for (final b in model.shown) ListTile(title: Text(b.name), trailing: Text('€\${b.price.toStringAsFixed(2)}')),
            ],
          ),
        ),
      );
}
`,
    tryit: ['The server renames <code>brd_nm</code> to <code>name</code>. How many files change?', 'Sort the breads by price. Which file is the right place?']
  }],
  recap: [
    'UI layer: views show, view models hold the state and actions of a screen.',
    'Data layer: repositories are the source of truth, services talk to the outside.',
    'Data flows up, taps flow down, and nobody skips a layer.',
    'Dependencies come in through the constructor, so tests can pass in fakes.',
    'Start small. Add layers when the code asks for them.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'fl-architecture-x1', title: 'Where does this line belong?',
      instructions: '<p>Put each piece of work in its place.</p>',
      buckets: ['View', 'View model', 'Repository', 'Service'],
      items: [
        { text: 'Show a red border around a wrong phone number', bucket: 'View', why: 'It is about how something looks.' },
        { text: 'Remember that the "vegan" filter is on', bucket: 'View model', why: 'State of this one screen.' },
        { text: 'Give back the saved menu when there is no connection', bucket: 'Repository', why: 'It decides where data comes from.' },
        { text: 'Send GET /breads and read the status code', bucket: 'Service', why: 'It talks to one outside system.' },
        { text: 'Decide that the Order button is off while an order is being sent', bucket: 'View model', why: 'A rule of the screen that can be tested without widgets. The view only reads canOrder.' },
        { text: 'Turn prc_ct: 480 into a price of 4.80', bucket: 'Repository', why: 'Translates the shape of the API into the shape of the app.' },
        { text: 'Ask the phone for its position through a plugin', bucket: 'Service', why: 'A plugin is an outside system too.' },
        { text: 'Choose two columns when there is room', bucket: 'View', why: 'Layout.' }
      ], hint: 'Looks: view. State of a screen: view model. Source and shape of data: repository. A conversation with the outside: service.' },
    { kind: 'flutter', id: 'fl-architecture-x2', title: 'Take the page apart',
      instructions: fm`
‹VoucherPage› does everything itself. Move the logic into a ‹VoucherViewModel extends ChangeNotifier›:

- its constructor takes the ‹VoucherRepository›,
- ‹Future<void> check(String code)› asks the repository and sets ‹message›: ‹10% off› for a discount of 10, or ‹Unknown code› for ‹null›,
- ‹bool busy› is true while it waits. Listeners are told at the start and at the end.

‹VoucherPage› gets the view model and only shows ‹message› and passes on the code. While ‹busy› is true, the button is off.`,
      starter: fl`
import 'package:material_ui/material_ui.dart';

class VoucherRepository {
  Future<int?> discount(String code) async {
    await Future<void>.delayed(const Duration(milliseconds: 400));
    return {'BREAD10': 10, 'CAKE25': 25}[code];
  }
}

void main() => runApp(const MaterialApp(home: VoucherPage()));

class VoucherPage extends StatefulWidget {
  const VoucherPage({super.key});
  @override
  State<VoucherPage> createState() => _VoucherPageState();
}

class _VoucherPageState extends State<VoucherPage> {
  final code = TextEditingController();
  String message = '';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF3EADB),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          spacing: 12,
          children: [
            TextField(controller: code, decoration: const InputDecoration(labelText: 'Voucher')),
            FilledButton(
              onPressed: () async {
                final d = await VoucherRepository().discount(code.text);
                setState(() => message = d == null ? 'Unknown code' : '$d% off');
              },
              child: const Text('Check'),
            ),
            Text(message),
          ],
        ),
      ),
    );
  }
}
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';

class VoucherRepository {
  Future<int?> discount(String code) async {
    await Future<void>.delayed(const Duration(milliseconds: 400));
    return {'BREAD10': 10, 'CAKE25': 25}[code];
  }
}

class VoucherViewModel extends ChangeNotifier {
  VoucherViewModel(this._vouchers);
  final VoucherRepository _vouchers;

  String message = '';
  bool busy = false;

  Future<void> check(String code) async {
    busy = true;
    notifyListeners();
    final d = await _vouchers.discount(code);
    message = d == null ? 'Unknown code' : '$d% off';
    busy = false;
    notifyListeners();
  }
}

void main() => runApp(MaterialApp(home: VoucherPage(model: VoucherViewModel(VoucherRepository()))));

class VoucherPage extends StatefulWidget {
  const VoucherPage({super.key, required this.model});
  final VoucherViewModel model;
  @override
  State<VoucherPage> createState() => _VoucherPageState();
}

class _VoucherPageState extends State<VoucherPage> {
  final code = TextEditingController();

  @override
  void dispose() {
    code.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final model = widget.model;
    return Scaffold(
      backgroundColor: const Color(0xFFF3EADB),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: ListenableBuilder(
          listenable: model,
          builder: (context, _) => Column(
            spacing: 12,
            children: [
              TextField(controller: code, decoration: const InputDecoration(labelText: 'Voucher')),
              FilledButton(onPressed: model.busy ? null : () => model.check(code.text), child: const Text('Check')),
              Text(model.message),
            ],
          ),
        ),
      ),
    );
  }
}
`,
      starterError: true,
      tests: fl`
class FakeVouchers extends VoucherRepository { @override Future<int?> discount(String code) async => code == 'TEST' ? 50 : null; }
check('the view model works without a screen, with a fake repository', (t) async {
  final m = VoucherViewModel(FakeVouchers());
  await m.check('TEST'); expect(m.message, '50% off');
  await m.check('NOPE'); expect(m.message, 'Unknown code');
});
check('busy is true while it waits, and listeners hear it', (t) async {
  final m = VoucherViewModel(FakeVouchers()); final seen = <bool>[]; m.addListener(() => seen.add(m.busy));
  await m.check('TEST'); expect(seen, [true, false]);
});
check('the page shows the result', (t) async {
  await t.enterText(find.byType(TextField), 'BREAD10'); await t.tap(find.text('Check'));
  expect(t.widget<FilledButton>(find.byType(FilledButton)).onPressed, isNull, reason: 'The button should be off while busy.');
  await t.pump(const Duration(milliseconds: 700));
  expect(find.text('10% off'), findsOneWidget);
});
`,
      hint: 'Write the view model first. Then the page only needs a ListenableBuilder, model.message, model.busy and model.check(code.text).' }
  ],
  quiz: [
    { q: 'A view model must not know:', options: ['Any widget or BuildContext', 'The repository', 'The state of its screen'], answer: 0, explain: 'Then it can be tested without a screen.' },
    { q: 'What is a repository?', options: ['The one source of truth for a subject, such as breads', 'A folder in Git', 'A class for each table'], answer: 0, explain: 'It decides where the data comes from and in which shape it goes on.' },
    { q: 'What does dependency injection mean here?', options: ['A class gets what it needs through its constructor', 'You need the package get_it', 'Classes make their own helpers'], answer: 0, explain: 'A test can then pass in a fake.' },
    { q: 'The server renames a field. In a layered app you change:', options: ['One class in the data layer', 'Each page that shows it', 'The view models'], answer: 0, explain: 'The rest of the app only knows your own models.' },
    { q: 'When do you add a domain layer with use cases?', options: ['When several view models share the same rule', 'Always, from the first day', 'Never'], answer: 0, explain: 'It is optional. Without a reason it is only extra files.' }
  ],
  project: { kind: 'decision', id: 'fl-architecture-project', title: 'Plan the bakery app',
    instructions: '<p>Plan the layers of the complete bakery app: a menu with search, a basket that survives a restart, orders with a live status, and favourites. It runs on phones, on the web and at the counter.</p>',
    prompts: [{ label: 'Views and view models', rows: 4 }, { label: 'Repositories, and what each one is the source of truth for', rows: 4 }, { label: 'Services', rows: 3 }, { label: 'What is different on the counter computer? Which layers change?', rows: 3 }],
    checklist: ['Each screen has one view and one view model.', 'Repositories are named after subjects.', 'Each outside system has a service.', 'The counter app gets other views and shares the data layer.'],
    model: '<p>Views and view models: Menu, BreadDetails, Basket, Checkout, OrderStatus, Favourites. Repositories: BreadRepository (menu, with a copy on the phone), BasketRepository (basket, saved locally), OrderRepository (orders and their live status), FavouritesRepository. Services: BakeryApi (HTTP), OrderSocket (live status), LocalDatabase, KeyValueStore. The counter gets wide views with keyboard shortcuts and a view model for the queue of orders. Repositories and services stay the same, plus one PrinterService.</p>',
    hint: 'Begin with the subjects of the shop, not with the screens.' }
});

window.LESSONS.push({
  id: 'fl-provider',
  title: 'Shared state with ChangeNotifier and provider',
  summary: 'State that several pages need: putting it in a ChangeNotifier outside the widgets, listening with ListenableBuilder, handing it to the whole app with the provider package, and rebuilding only the widgets that really depend on a change with watch, read and select.',
  sections: [
    { heading: 'The problem', html: fm`
The basket is shown on the menu page (a badge), on the basket page (the list) and at the checkout (the total). With ‹setState›, the basket has to live above all three pages, so at the top of the app. Then every page in between must pass it on through its constructor, even if it does not use it. And one tap rebuilds the whole app.

This is called **prop drilling**. The answer is to take the data out of the widgets, and to let each widget subscribe to what it needs.` },
    { heading: 'How it works', html: fm`
**1. A class for the data.** A ‹ChangeNotifier› is an ordinary Dart class that can tell others "I have changed":

~~~
class Basket extends ChangeNotifier {
  final List<Product> _items = [];

  List<Product> get items => List.unmodifiable(_items);    // look, but do not touch
  double get total => _items.fold(0, (sum, p) => sum + p.price);

  void add(Product p) {
    _items.add(p);
    notifyListeners();          // tell everybody who listens
  }
}
~~~

There is no widget in it, so you can test it without a screen.

**2. Listening, without a package.** ‹ListenableBuilder› rebuilds its part when the notifier calls:

~~~
ListenableBuilder(
  listenable: basket,
  builder: (context, child) => Text('\${basket.items.length} items'),
)
~~~

For a single value there is the ready-made ‹ValueNotifier(0)›, with ‹ValueListenableBuilder›.

**3. Handing it out: the package ‹provider›.** Put the basket above the app once. Everything below can reach it:

~~~
void main() => runApp(
  ChangeNotifierProvider(create: (context) => Basket(), child: const BakeryApp()),
);
~~~

<table><tr><th>In a widget</th><th>What it does</th><th>Where</th></tr><tr><td>‹context.watch<Basket>()›</td><td>Gives the basket and rebuilds this widget at every change</td><td>In ‹build›</td></tr><tr><td>‹context.select((Basket b) => b.total)›</td><td>Rebuilds only when **this value** changes</td><td>In ‹build›</td></tr><tr><td>‹context.read<Basket>()›</td><td>Gives the basket once, without listening</td><td>In ‹onPressed› and other events</td></tr></table>

‹Consumer<Basket>› does the same as ‹watch›, but only for a small part inside a larger ‹build›.` },
    { heading: 'Under the hood', html: fm`
A ‹ChangeNotifier› keeps a list of functions. ‹addListener› adds one, and ‹notifyListeners› calls them all. That is the entire class.

‹provider› combines two things you already know. A ‹ChangeNotifierProvider› is a StatefulWidget that makes the notifier when somebody first needs it, listens to it and disposes it at the end. Below that it puts an [[#fl-inside|InheritedWidget]]. ‹context.watch› is the ‹dependOnInheritedWidgetOfExactType› of the last lesson, so only the elements that called it are rebuilt. ‹select› additionally remembers the last value and compares it with the new one, using ‹==›.

That comparison has a consequence: if you ‹select› a list and change it **in place**, it is still the same list, and nothing happens. Select a value that really changes, such as the length, or make a new list for each change. The Dart course explains why in [[static-equality|equality]].` },
    { heading: 'Worked example', html: fm`
The basket in full. Every widget that is built prints its name, so the console shows who was really rebuilt. Add a bun and compare: the badge and the total are built again, the page and its rows are not.` },
    { heading: 'In real tools', html: fm`
- **provider** is made by the same author as Riverpod, and Flutter's own documentation uses it. It is stable and small, a good first choice.
- ‹MultiProvider› prevents a staircase when you have several providers. ‹ProxyProvider› makes one from another.
- DevTools shows the providers of a running app with their current values.
- ‹InheritedNotifier› does a small part of this without a package.` },
    { heading: 'Common mistakes', html: fm`
- **Forgetting ‹notifyListeners()›.** The data changes and no screen follows. The stale counter again, in a new place.
- **‹watch› in ‹onPressed›.** An event does not need to listen: provider reports an error. Use ‹read›.
- **‹read› in ‹build›** to "avoid rebuilds". Now the widget never updates.
- **‹ProviderNotFoundException›**: the context is above the provider, or on another page, because the provider was placed inside a single page and not above ‹MaterialApp›.
- **A public list**: ‹basket.items.add(...)› changes the data without telling anybody. Keep it private.
- **‹ChangeNotifierProvider.value(value: Basket())›.** This makes a new basket at every rebuild and never disposes it. ‹.value› is for an object that already exists.` },
    { heading: 'Best practices', html: fm`
- Start with ‹setState›. Move state out when a second page needs it.
- Private fields, public getters, and methods with names from the shop: ‹add›, ‹clear›, ‹applyVoucher›.
- One notifier for each subject (basket, user, settings), not one for the whole app.
- Listen as low in the tree as you can.
- What stays in one widget (open or closed, the focus) also stays with ‹setState›.` }
  ],
  phones: [{
    id: 'fl-provider-basket', title: 'Who gets rebuilt?',
    brief: 'Press the plus signs and read the console. Only the widgets that watch or select are built again.',
    code: fl`
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

typedef Product = ({String name, double price});
const menu = <Product>[(name: 'Cinnamon bun', price: 2.4), (name: 'Rye bread', price: 4.8), (name: 'Cheesecake', price: 18)];

class Basket extends ChangeNotifier {
  final List<Product> _items = [];

  int get count => _items.length;
  double get total => _items.fold(0, (sum, p) => sum + p.price);

  void add(Product p) {
    _items.add(p);
    notifyListeners();
  }
}

void main() => runApp(
      ChangeNotifierProvider(create: (context) => Basket(), child: const BakeryApp()),
    );

class BakeryApp extends StatelessWidget {
  const BakeryApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.deepOrange, surface: const Color(0xFFF3EADB))),
        home: const MenuPage(),
      );
}

class MenuPage extends StatelessWidget {
  const MenuPage({super.key});

  @override
  Widget build(BuildContext context) {
    print('build MenuPage');
    return Scaffold(
      appBar: AppBar(title: const Text('Menu'), actions: const [BasketBadge(), SizedBox(width: 20)]),
      body: Column(children: [for (final p in menu) ProductRow(p)]),
      bottomNavigationBar: const TotalBar(),
    );
  }
}

class BasketBadge extends StatelessWidget {
  const BasketBadge({super.key});

  @override
  Widget build(BuildContext context) {
    final count = context.watch<Basket>().count;
    print('build BasketBadge');
    return Badge(label: Text('$count'), child: const Icon(Icons.shopping_basket));
  }
}

class ProductRow extends StatelessWidget {
  const ProductRow(this.product, {super.key});
  final Product product;

  @override
  Widget build(BuildContext context) {
    print('build ProductRow \${product.name}');
    return ListTile(
      title: Text(product.name),
      trailing: IconButton(icon: const Icon(Icons.add), onPressed: () => context.read<Basket>().add(product)),
    );
  }
}

class TotalBar extends StatelessWidget {
  const TotalBar({super.key});

  @override
  Widget build(BuildContext context) {
    final total = context.select((Basket b) => b.total);
    print('build TotalBar');
    return Container(
      color: const Color(0xFFE9CDA9),
      padding: const EdgeInsets.all(20),
      child: Text('Total €\${total.toStringAsFixed(2)}', style: const TextStyle(fontSize: 20)),
    );
  }
}
`,
    tryit: ['Change <code>read</code> in ProductRow to <code>watch</code>, press a plus, and read the error.', 'Add a <code>Text(\'\${context.watch&lt;Basket&gt;().count}\')</code> to MenuPage. Now one tap rebuilds everything.', 'Add a free sample with the price 0. The badge is rebuilt, but the total bar is not, because its value did not change.']
  }],
  recap: [
    'State that several pages need lives in a class outside the widgets.',
    'A ChangeNotifier calls its listeners when you call notifyListeners.',
    'ChangeNotifierProvider hands it out to everything below it.',
    'watch in build, read in events, select for a single value.',
    'Keep the data private, and change it only through methods.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-provider-x1', title: 'A ChangeNotifier for the oven',
      instructions: fm`
Write the class ‹Oven extends ChangeNotifier›:

- a getter ‹temperature› that starts at 180, and a getter ‹isHot› that is true from 200 upwards,
- a method ‹warmer()› that adds 20, up to at most 260,
- listeners are told only when the temperature really changed, so not at 260.

Then show ‹180 °C› with a ‹ListenableBuilder›, and let the button call ‹warmer›.`,
      starter: fl`
${flApp('OvenPage()', 'red')}

class Oven extends ChangeNotifier {
  int get temperature => 180;
  bool get isHot => false;
  void warmer() {}
}

final oven = Oven();

class OvenPage extends StatelessWidget {
  const OvenPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('\${oven.temperature} °C', style: const TextStyle(fontSize: 48))),
      floatingActionButton: FloatingActionButton(onPressed: oven.warmer, child: const Icon(Icons.local_fire_department)),
    );
  }
}
`,
      solution: fl`
${flApp('OvenPage()', 'red')}

class Oven extends ChangeNotifier {
  int _temperature = 180;

  int get temperature => _temperature;
  bool get isHot => _temperature >= 200;

  void warmer() {
    if (_temperature >= 260) return;
    _temperature += 20;
    notifyListeners();
  }
}

final oven = Oven();

class OvenPage extends StatelessWidget {
  const OvenPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: ListenableBuilder(
          listenable: oven,
          builder: (context, _) => Text('\${oven.temperature} °C', style: const TextStyle(fontSize: 48)),
        ),
      ),
      floatingActionButton: FloatingActionButton(onPressed: oven.warmer, child: const Icon(Icons.local_fire_department)),
    );
  }
}
`,
      tests: fl`
check('a new oven is 180 degrees and not hot', (t) { final o = Oven(); expect(o.temperature, 180); expect(o.isHot, isFalse); });
check('warmer adds 20 and tells the listeners', (t) {
  final o = Oven(); var calls = 0; o.addListener(() => calls++);
  o.warmer(); expect(o.temperature, 200); expect(o.isHot, isTrue); expect(calls, 1);
});
check('it stops at 260 and stays silent', (t) {
  final o = Oven(); var calls = 0; o.addListener(() => calls++);
  for (var i = 0; i < 10; i++) { o.warmer(); }
  expect(o.temperature, 260); expect(calls, 4, reason: 'Listeners were called $calls times. There were only 4 changes.');
});
check('the screen follows', (t) async {
  expect(find.text('180 °C'), findsOneWidget);
  await t.tap(find.byType(FloatingActionButton)); await t.pumpAndSettle();
  expect(find.text('200 °C'), findsOneWidget);
});
`,
      hint: 'A private field _temperature, two getters, and if (_temperature >= 260) return; at the start of warmer.' },
    { kind: 'flutter', id: 'fl-provider-x2', title: 'Favourites on two pages',
      instructions: fm`
Share the favourites between two pages with provider. The class ‹Favourites› is ready.

- Provide one ‹Favourites› to the whole app.
- On ‹BreadsPage›, a tap on the heart calls ‹toggle›, and the icon follows: ‹Icons.favorite› or ‹Icons.favorite_border›.
- ‹FavouritesPage› (opened with the button) lists the names of the favourites.`,
      starter: fl`
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

class Favourites extends ChangeNotifier {
  final Set<String> _names = {};
  Set<String> get names => Set.unmodifiable(_names);
  bool contains(String name) => _names.contains(name);
  void toggle(String name) {
    _names.contains(name) ? _names.remove(name) : _names.add(name);
    notifyListeners();
  }
}

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.pink, surface: const Color(0xFFF3EADB))),
      home: const BreadsPage(),
    ));

class BreadsPage extends StatelessWidget {
  const BreadsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Breads'),
        actions: [
          TextButton(
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const FavouritesPage())),
            child: const Text('Favourites'),
          ),
        ],
      ),
      body: Column(
        children: [
          for (final name in ['Rye', 'Spelt', 'Corn'])
            ListTile(
              title: Text(name),
              trailing: IconButton(icon: const Icon(Icons.favorite_border), onPressed: () {}),
            ),
        ],
      ),
    );
  }
}

class FavouritesPage extends StatelessWidget {
  const FavouritesPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(appBar: AppBar(title: const Text('My favourites')));
  }
}
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

class Favourites extends ChangeNotifier {
  final Set<String> _names = {};
  Set<String> get names => Set.unmodifiable(_names);
  bool contains(String name) => _names.contains(name);
  void toggle(String name) {
    _names.contains(name) ? _names.remove(name) : _names.add(name);
    notifyListeners();
  }
}

void main() => runApp(ChangeNotifierProvider(
      create: (_) => Favourites(),
      child: MaterialApp(
        theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.pink, surface: const Color(0xFFF3EADB))),
        home: const BreadsPage(),
      ),
    ));

class BreadsPage extends StatelessWidget {
  const BreadsPage({super.key});

  @override
  Widget build(BuildContext context) {
    final favourites = context.watch<Favourites>();
    return Scaffold(
      appBar: AppBar(
        title: const Text('Breads'),
        actions: [
          TextButton(
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const FavouritesPage())),
            child: const Text('Favourites'),
          ),
        ],
      ),
      body: Column(
        children: [
          for (final name in ['Rye', 'Spelt', 'Corn'])
            ListTile(
              title: Text(name),
              trailing: IconButton(
                icon: Icon(favourites.contains(name) ? Icons.favorite : Icons.favorite_border),
                onPressed: () => context.read<Favourites>().toggle(name),
              ),
            ),
        ],
      ),
    );
  }
}

class FavouritesPage extends StatelessWidget {
  const FavouritesPage({super.key});

  @override
  Widget build(BuildContext context) {
    final names = context.watch<Favourites>().names;
    return Scaffold(
      appBar: AppBar(title: const Text('My favourites')),
      body: Column(children: [for (final n in names) ListTile(title: Text(n))]),
    );
  }
}
`,
      tests: fl`
Finder heart(String n) => find.descendant(of: find.widgetWithText(ListTile, n), matching: find.byType(IconButton));
check('a tap fills one heart', (t) async {
  await t.tap(heart('Spelt')); await t.pumpAndSettle();
  expect(find.byIcon(Icons.favorite), findsOneWidget);
  expect(find.descendant(of: heart('Spelt'), matching: find.byIcon(Icons.favorite)), findsOneWidget);
});
check('the other page shows the favourites', (t) async {
  await t.tap(heart('Rye')); await t.tap(find.text('Favourites')); await t.pumpAndSettle();
  final page = find.byType(FavouritesPage);
  expect(find.descendant(of: page, matching: find.text('Spelt')), findsOneWidget);
  expect(find.descendant(of: page, matching: find.text('Rye')), findsOneWidget);
  expect(find.descendant(of: page, matching: find.text('Corn')), findsNothing);
});
check('back on the first page, the hearts are still there', (t) async {
  await t.tap(find.byType(BackButton)); await t.pumpAndSettle();
  expect(find.byIcon(Icons.favorite), findsNWidgets(2));
  await t.tap(heart('Rye')); await t.pumpAndSettle();
  expect(find.byIcon(Icons.favorite), findsOneWidget);
});
`,
      hint: 'Put ChangeNotifierProvider(create: (_) => Favourites(), child: MaterialApp(…)) above the MaterialApp, because new pages are placed below MaterialApp, not below BreadsPage.' }
  ],
  quiz: [
    { q: 'What does notifyListeners do?', options: ['Calls every function that was added as a listener', 'Rebuilds the whole app', 'Saves the data'], answer: 0, explain: 'The listeners then decide what to do, for example rebuild a widget.' },
    { q: 'In onPressed you use:', options: ['context.read', 'context.watch', 'context.select'], answer: 0, explain: 'An event only needs the object once.' },
    { q: 'TotalBar should only rebuild when the total changes:', options: ['context.select((Basket b) => b.total)', 'context.watch<Basket>()', 'context.read<Basket>()'], answer: 0, explain: 'select compares the old and the new value.' },
    { q: 'A provider is placed inside page A. Page B, opened with push, gets:', options: ['ProviderNotFoundException', 'The same object', 'A copy'], answer: 0, explain: 'Page B is a neighbour of page A below the Navigator, not a child of it.' },
    { q: 'Why is the list in Basket private?', options: ['So that nobody changes it without notifyListeners', 'Private lists are faster', 'Dart requires it'], answer: 0, explain: 'All changes go through methods that tell the listeners.' }
  ],
  project: { kind: 'flutter', id: 'fl-provider-project', title: 'A basket with amounts and a voucher',
    instructions: fm`
Write a ‹Basket extends ChangeNotifier› and a page for it.

The class (it is tested without a screen):

- ‹add(String name, double price)› adds one piece. ‹remove(String name)› takes one away, and the product disappears at zero.
- ‹amountOf(String name)› gives the number, and 0 for something that is not in it.
- ‹applyVoucher(String code)›: the code ‹BREAD10› gives 10% off and returns ‹true›. Another code returns ‹false› and changes nothing.
- ‹total› is the sum, with the discount.

The page: a row for ‹Rye bread› (5.00) with a plus and a minus button and the amount, a button ‹Use BREAD10›, and the text ‹Total €0.00›. Hand out the basket with provider.`,
    starter: fl`
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

class Basket extends ChangeNotifier {
  void add(String name, double price) {}
  void remove(String name) {}
  int amountOf(String name) => 0;
  bool applyVoucher(String code) => false;
  double get total => 0;
}

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB))),
      home: const BasketPage(),
    ));

class BasketPage extends StatelessWidget {
  const BasketPage({super.key});

  @override
  Widget build(BuildContext context) => const Scaffold(body: Text('Total €0.00'));
}
`,
    solution: fl`
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

class Basket extends ChangeNotifier {
  final Map<String, ({double price, int amount})> _lines = {};
  bool _voucher = false;

  void add(String name, double price) {
    _lines[name] = (price: price, amount: amountOf(name) + 1);
    notifyListeners();
  }

  void remove(String name) {
    final line = _lines[name];
    if (line == null) return;
    if (line.amount == 1) {
      _lines.remove(name);
    } else {
      _lines[name] = (price: line.price, amount: line.amount - 1);
    }
    notifyListeners();
  }

  int amountOf(String name) => _lines[name]?.amount ?? 0;

  bool applyVoucher(String code) {
    if (code != 'BREAD10') return false;
    _voucher = true;
    notifyListeners();
    return true;
  }

  double get total => _lines.values.fold(0.0, (sum, l) => sum + l.price * l.amount) * (_voucher ? 0.9 : 1);
}

void main() => runApp(ChangeNotifierProvider(
      create: (_) => Basket(),
      child: MaterialApp(
        theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB))),
        home: const BasketPage(),
      ),
    ));

class BasketPage extends StatelessWidget {
  const BasketPage({super.key});

  @override
  Widget build(BuildContext context) {
    final basket = context.watch<Basket>();
    return Scaffold(
      appBar: AppBar(title: const Text('Basket')),
      body: Column(
        children: [
          ListTile(
            title: const Text('Rye bread'),
            trailing: Row(
              mainAxisSize: .min,
              children: [
                IconButton(icon: const Icon(Icons.remove), onPressed: () => basket.remove('Rye bread')),
                Text('\${basket.amountOf('Rye bread')}'),
                IconButton(icon: const Icon(Icons.add), onPressed: () => basket.add('Rye bread', 5)),
              ],
            ),
          ),
          OutlinedButton(onPressed: () => basket.applyVoucher('BREAD10'), child: const Text('Use BREAD10')),
          const SizedBox(height: 16),
          Text('Total €\${basket.total.toStringAsFixed(2)}', style: Theme.of(context).textTheme.headlineSmall),
        ],
      ),
    );
  }
}
`,
    tests: fl`
check('add, remove and amountOf', (t) {
  final b = Basket(); b.add('Bun', 2); b.add('Bun', 2); b.add('Cake', 20);
  expect(b.amountOf('Bun'), 2); expect(b.total, closeTo(24, .001));
  b.remove('Bun'); b.remove('Bun'); b.remove('Bun');
  expect(b.amountOf('Bun'), 0); expect(b.total, closeTo(20, .001));
});
check('the voucher', (t) {
  final b = Basket(); b.add('Cake', 20);
  expect(b.applyVoucher('FREE'), isFalse); expect(b.total, closeTo(20, .001));
  expect(b.applyVoucher('BREAD10'), isTrue); expect(b.total, closeTo(18, .001));
  b.add('Bun', 10); expect(b.total, closeTo(27, .001));
});
check('listeners hear every change', (t) {
  final b = Basket(); var n = 0; b.addListener(() => n++);
  b.add('Bun', 2); b.remove('Bun'); b.applyVoucher('BREAD10');
  expect(n, 3);
});
check('the page works', (t) async {
  await t.tap(find.byIcon(Icons.add)); await t.tap(find.byIcon(Icons.add)); await t.pumpAndSettle();
  expect(find.text('Total €10.00'), findsOneWidget); expect(find.text('2'), findsOneWidget);
  await t.tap(find.text('Use BREAD10')); await t.pumpAndSettle();
  expect(find.text('Total €9.00'), findsOneWidget);
  await t.tap(find.byIcon(Icons.remove)); await t.pumpAndSettle();
  expect(find.text('Total €4.50'), findsOneWidget);
});
`,
    hint: 'A Map from the name to a record (price, amount) is enough. total is a getter, so it can never be out of date.' }
});

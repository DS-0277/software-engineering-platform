window.LESSONS.push({
  id: 'fl-ship',
  title: 'Shipping to phones, the web and desktops',
  summary: 'Translations, icons and start screens, separate versions for testing and for customers, version numbers and signing, the App Store and Google Play, publishing on the web and as a desktop program, automatic builds, and watching the app after the release. The chapter ends with the complete bakery app.',
  sections: [
    { heading: 'The problem', html: fm`
The app works on your phone. Between that and "customers use it" stand a surprising number of small steps: a second language, an icon in twenty sizes, a signature that you must never lose, a review by Apple, a certificate for Windows. And after two weeks the same again, for the next version.

Done by hand, this takes a day and goes wrong at the one step you forgot. So we do it once with care, and then let a computer repeat it.` },
    { heading: 'How it works', html: fm`
**1. Translations.** Put each language into a file, ‹lib/l10n/app_en.arb› and ‹app_km.arb›:

~~~
{
  "greeting": "Good morning, {name}!",
  "breads": "{count, plural, =0{No breads} =1{1 bread} other{{count} breads}}"
}
~~~

With ‹generate: true› in ‹pubspec.yaml› and a small ‹l10n.yaml›, Flutter writes a class for it. You use ‹AppLocalizations.of(context)!.breads(3)›. A missing text or parameter is found by the compiler. The package **intl** formats dates and prices for each country.

**2. Icon and start screen.** **flutter_launcher_icons** and **flutter_native_splash** make all the sizes from one picture.

**3. Two versions side by side.** The test version talks to the test server, and has its own name and icon:

~~~
$ flutter run --dart-define-from-file=config/test.json
$ flutter build appbundle --flavor production --dart-define-from-file=config/production.json
~~~

In the code: ‹const api = String.fromEnvironment('API_URL');›. **Flavours** also change the app id, so that both versions fit on one phone. These values are **not secret**: they are inside the app.

**4. Version.** ‹version: 1.4.0+27› in ‹pubspec.yaml›. The first part is for people. The number after the plus must be higher for each upload.

**5. Build and publish:**

<table><tr><th>Target</th><th>Command</th><th>Goes to</th><th>Needs</th></tr><tr><td>Android</td><td>‹flutter build appbundle›</td><td>Google Play</td><td>an upload key, a developer account (paid once)</td></tr><tr><td>iPhone, iPad</td><td>‹flutter build ipa›</td><td>TestFlight, then the App Store</td><td>a Mac, an Apple developer account (paid each year)</td></tr><tr><td>Web</td><td>‹flutter build web --wasm›</td><td>any web host</td><td>HTTPS</td></tr><tr><td>Windows</td><td>‹flutter build windows›</td><td>an installer or the Microsoft Store</td><td>a certificate for signing</td></tr><tr><td>macOS</td><td>‹flutter build macos›</td><td>a .dmg or the Mac App Store</td><td>signed and notarised by Apple</td></tr><tr><td>Linux</td><td>‹flutter build linux›</td><td>Snap Store, Flathub, AppImage</td><td>one build for each processor type</td></tr></table>` },
    { heading: 'Under the hood', html: fm`
**Signing** proves that an update comes from the same people as the app. Android uses a **keystore**, a file with a key and a password. Google Play keeps the real key and gives you a separate **upload key**, which can be replaced if you lose it. Apple uses a **certificate** (who you are) and a **provisioning profile** (which app, which abilities, which test devices). Neither file nor password belongs in Git. Keep them in the secret store of your build service.

**A release build** is different from what you see while developing. The code is compiled ahead of time, checks such as ‹assert› are gone, and icons that you do not use are removed from the font. That is why some mistakes appear only here. Test the release version itself, on a real device, before each upload.

**Updates take time.** A review takes from hours to a few days, and many users update late, or never. So a phone app of version 1.2 may still ask your server in two years. Never remove something from the API that old versions need, and build in a friendly "Please update" page before you need it. On the web, everybody has the new version at the next visit.

**Staged release.** Google Play and the App Store can give a new version to 1%, then 10%, then everybody. Watch the crashes in between. A bad version can be stopped, but not taken back from a phone.` },
    { heading: 'Worked example', html: fm`
A workflow for GitHub Actions that tests each change, and builds for three targets when you create a version tag. The jobs run at the same time, on three kinds of computers:

~~~
name: Flutter
on:
  pull_request:
  push:
    tags: ['v*']
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: subosito/flutter-action@v2
        with: { channel: stable, cache: true }
      - run: dart format --set-exit-if-changed .
      - run: flutter analyze
      - run: flutter test
  build:
    needs: test
    if: startsWith(github.ref, 'refs/tags/')
    strategy:
      matrix:
        include:
          - { os: ubuntu-latest,  target: 'web --wasm' }
          - { os: windows-latest, target: windows }
          - { os: macos-latest,   target: 'ipa --export-options-plist=ios/export.plist' }
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v6
      - uses: subosito/flutter-action@v2
      - run: flutter build \${{ matrix.target }}
      - uses: actions/upload-artifact@v6
        with: { name: 'build-\${{ matrix.os }}', path: build/ }
~~~

The signing steps are left out here, because each store has its own. Check the current version numbers of the actions when you copy it.

The example below shows translated texts with plurals. In a real project, Flutter writes the class ‹Texts› for you from the ‹.arb› files.` },
    { heading: 'In real tools', html: fm`
- **Codemagic** and **Bitrise** are build services made for apps, with Macs and signing built in. **fastlane** automates the uploads and screenshots, on any service.
- **Shorebird** can deliver changes to Dart code without a new review. Read the rules of the stores first.
- **Crash reports**: Firebase Crashlytics or Sentry. Upload the symbols of each build, or you will only see numbers.
- **Stores** ask for a privacy form, an age rating and screenshots in several sizes. Plan half a day for the first time. New personal accounts at Google Play must also run a test with a group of testers for two weeks.
- **very_good_cli** creates a project with flavours, translations, tests and a workflow from the first day.` },
    { heading: 'Common mistakes', html: fm`
- **The keystore only on one laptop**, or in the public repository.
- **Forgetting the number after the plus.** The store refuses the upload.
- **Secret keys in ‹--dart-define›.** Anybody can read them in the app.
- **Texts put together from pieces**: ‹'You have ' + n + ' breads'›. In other languages, the order and the plural are different. One text with placeholders works everywhere.
- **The first test of the release version by customers.**
- **Hidden costs**: an app that needs an Apple account each year, a Windows certificate, and time for each new version of iOS and Android.` },
    { heading: 'Best practices', html: fm`
- Set up the automatic build in the first week, when the app is still small.
- Start with one target, usually the one where your users are. The web is the fastest way to show something.
- Release often and small. A version with three changes is easy to understand when something goes wrong.
- After each release: look at crashes for a day, then widen it.
- Keep a list of steps in the repository, and shorten it with every release.

**Beyond this chapter.** Games: **Flame**. Backends without your own server: **Firebase** and **Supabase**. 3D graphics: **Flutter GPU** and ‹flutter_scene›. Each has good documentation, and you now know enough to follow it.` }
  ],
  phones: [{
    id: 'fl-ship-languages', title: 'One app, three languages',
    brief: 'Choose a language and change the number. Look at how each language builds the plural, the date and the price in its own way.',
    code: fl`
import 'package:intl/date_symbol_data_local.dart';
import 'package:intl/intl.dart';
import 'package:material_ui/material_ui.dart';

// Flutter writes a class like this one from your .arb files.
class Texts {
  const Texts(this.locale);
  final String locale;

  String ready(int n) => Intl.plural(
        n,
        locale: locale,
        zero: _t('No breads are ready', 'Es sind keine Brote fertig', 'Aucun pain n\'est prêt'),
        one: _t('1 bread is ready', '1 Brot ist fertig', '1 pain est prêt'),
        other: _t('$n breads are ready', '$n Brote sind fertig', '$n pains sont prêts'),
      );

  String get order => _t('Order', 'Bestellen', 'Commander');
  String _t(String en, String de, String fr) => {'en': en, 'de': de, 'fr': fr}[locale]!;
}

Future<void> main() async {
  await initializeDateFormatting();
  runApp(MaterialApp(
    theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.indigo, surface: const Color(0xFFF3EADB))),
    home: const ShopPage(),
  ));
}

class ShopPage extends StatefulWidget {
  const ShopPage({super.key});
  @override
  State<ShopPage> createState() => _ShopPageState();
}

class _ShopPageState extends State<ShopPage> {
  String locale = 'en';
  double n = 3;

  @override
  Widget build(BuildContext context) {
    final texts = Texts(locale);
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: .min,
          spacing: 16,
          children: [
            SegmentedButton(
              segments: const [ButtonSegment(value: 'en', label: Text('English')), ButtonSegment(value: 'de', label: Text('Deutsch')), ButtonSegment(value: 'fr', label: Text('Français'))],
              selected: {locale},
              onSelectionChanged: (s) => setState(() => locale = s.first),
            ),
            Text(texts.ready(n.round()), style: const TextStyle(fontSize: 24)),
            Text(DateFormat.yMMMMEEEEd(locale).format(DateTime(2027, 3, 14))),
            Text(NumberFormat.currency(locale: locale, symbol: '€').format(n.round() * 1234.5)),
            Slider(value: n, max: 5, divisions: 5, onChanged: (v) => setState(() => n = v)),
            FilledButton(onPressed: () {}, child: Text(texts.order)),
          ],
        ),
      ),
    );
  }
}
`,
    tryit: ['Set the slider to 0, 1 and 2 in French. Some languages treat 0 like 1, others have six kinds of plural. That is why you leave the choice to the library.', 'Add a fourth language. How many places do you have to change here? With .arb files, it is one new file.']
  }],
  recap: [
    'Texts in .arb files, one per language, with placeholders and plurals.',
    'The number after the plus goes up with every upload. Keys and passwords never go into Git.',
    'Each target has its own build, signature and way to the users.',
    'Old phone versions live for years, so the API must keep serving them.',
    'Let a build service test every change and build every release.'
  ],
  exercises: [
    { kind: 'scenario', type: 'order', id: 'fl-ship-x1', title: 'The way to a new version',
      instructions: '<p>Put the steps of a release in a sensible order.</p>',
      items: ['Merge the change after the automatic tests are green', 'Raise the version in pubspec.yaml, for example to 1.5.0+28', 'Create the tag v1.5.0, so that the build service builds and signs', 'Try out the release version on real devices with a few testers', 'Release it to 1% of the users and watch the crash reports', 'Release it to everybody'],
      hint: 'First correct, then built, then tried by a few, then by all.' },
    { kind: 'scenario', type: 'choice', id: 'fl-ship-x2', title: 'The API changes',
      instructions: '<p>In the new version of the app, the server field <code>price</code> is called <code>priceInCents</code>. When can you remove <code>price</code> from the server?</p>',
      options: [
        { text: 'When hardly anybody uses an old version any more: measure it, and ask the rest to update', why: 'Phone apps are not replaced at once. The server must serve both fields in the meantime.' },
        { text: 'On the day of the release', why: 'All users who have not updated yet would see errors.' },
        { text: 'As soon as Apple has approved it', why: 'Approved does not mean installed.' },
        { text: 'Never', why: 'You can remove it later. But you need to know who still uses it.' }
      ], answer: 0, hint: 'How many of your users have updated after one day?' },
    { kind: 'flutter', id: 'fl-ship-x3', title: 'Plurals without joined pieces',
      instructions: fm`
The text ‹'You have ' + n + ' new orders'› is wrong for one order, and cannot be translated well. Write ‹ordersText(int n, String locale)› with ‹Intl.plural›:

<table><tr><th>n</th><th>en</th><th>de</th></tr><tr><td>0</td><td>No new orders</td><td>Keine neuen Bestellungen</td></tr><tr><td>1</td><td>1 new order</td><td>1 neue Bestellung</td></tr><tr><td>more</td><td>5 new orders</td><td>5 neue Bestellungen</td></tr></table>

Unknown languages get the English text.`,
      starter: fl`
import 'package:intl/intl.dart';
${flApp('OrdersPage()', 'teal')}

String ordersText(int n, String locale) {
  return 'You have ' + '$n' + ' new orders';
}

class OrdersPage extends StatelessWidget {
  const OrdersPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        body: ListView(
          children: [
            for (final l in ['en', 'de'])
              for (final n in [0, 1, 5]) ListTile(title: Text(ordersText(n, l))),
          ],
        ),
      );
}
`,
      solution: fl`
import 'package:intl/intl.dart';
${flApp('OrdersPage()', 'teal')}

String ordersText(int n, String locale) => switch (locale) {
      'de' => Intl.plural(n, locale: 'de', zero: 'Keine neuen Bestellungen', one: '1 neue Bestellung', other: '$n neue Bestellungen'),
      _ => Intl.plural(n, locale: 'en', zero: 'No new orders', one: '1 new order', other: '$n new orders'),
    };

class OrdersPage extends StatelessWidget {
  const OrdersPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        body: ListView(
          children: [
            for (final l in ['en', 'de'])
              for (final n in [0, 1, 5]) ListTile(title: Text(ordersText(n, l))),
          ],
        ),
      );
}
`,
      tests: fl`
check('English', (t) { expect([0, 1, 5].map((n) => ordersText(n, 'en')).toList(), ['No new orders', '1 new order', '5 new orders']); });
check('German', (t) { expect([0, 1, 2].map((n) => ordersText(n, 'de')).toList(), ['Keine neuen Bestellungen', '1 neue Bestellung', '2 neue Bestellungen']); });
check('an unknown language gets English', (t) { expect(ordersText(3, 'xx'), '3 new orders'); });
check('the page shows them', (t) async { expect(find.text('1 neue Bestellung'), findsOneWidget); });
`,
      hint: 'Intl.plural(n, locale: \'en\', zero: …, one: …, other: …), and a switch over the language with _ for all the others.' }
  ],
  quiz: [
    { q: 'What does +27 mean in version: 1.4.0+27?', options: ['The build number, higher for each upload', 'The number of bugs', 'The minimum Android version'], answer: 0, explain: 'The stores refuse an upload with a number they already know.' },
    { q: 'Where does the password of the keystore belong?', options: ['In the secret store of the build service', 'In pubspec.yaml', 'In a dart-define'], answer: 0, explain: 'Never in the repository, and never in the app.' },
    { q: 'Which target reaches all users at once with a new version?', options: ['The web', 'The App Store', 'Google Play'], answer: 0, explain: 'The next visit loads the new files. Phones update when they want.' },
    { q: 'Why one text with placeholders instead of joined pieces?', options: ['Word order and plurals are different in each language', 'It is faster', 'Dart cannot join texts'], answer: 0, explain: 'The translator needs the whole sentence.' },
    { q: 'You have no Mac. How do you get an iPhone version?', options: ['With a build service that has Macs', 'With an Android emulator', 'It is not possible'], answer: 0, explain: 'GitHub Actions, Codemagic and others rent out Macs by the minute.' }
  ],
  project: { kind: 'flutter', id: 'fl-ship-project', title: 'Chapter project: the bakery app, on every screen', sizes: true,
    instructions: fm`
Bring the chapter together in one app that works on a phone, on the web and at the counter. Look at it in all three sizes.

- **State** (25.10): ‹Basket extends ChangeNotifier›, handed out with provider, with ‹add(name)›, ‹remove(name)›, ‹amountOf(name)› and ‹total›.
- **Data** (25.12): the page asks ‹fetchMenu()› once and shows a ‹CircularProgressIndicator› until the products arrive.
- **Menu** (25.5, 25.2): each product with its name, its price and ‹Icons.add›.
- **Layout** (25.7): **narrow** (below 700): the menu, and a bar at the bottom with ‹Basket (0)›. A tap on it opens ‹BasketPage› (25.8). **Wide**: menu and basket next to each other, without that bar.
- **Basket**: each product with its amount (‹2 × Rye bread›) and ‹Icons.remove›, the text ‹Total €9.60›, or ‹Your basket is empty›. The button ‹Order› is off when it is empty.`,
    starter: fl`
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

typedef Product = ({String name, double price});

int fetches = 0;
Future<List<Product>> fetchMenu() async {
  fetches++;
  await Future<void>.delayed(const Duration(milliseconds: 500));
  return [(name: 'Rye bread', price: 4.8), (name: 'Cinnamon bun', price: 2.4), (name: 'Cheesecake', price: 18)];
}

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.deepOrange, surface: const Color(0xFFF3EADB))),
      home: const ShopPage(),
    ));

class ShopPage extends StatelessWidget {
  const ShopPage({super.key});

  @override
  Widget build(BuildContext context) => const Scaffold(body: Placeholder());
}
`,
    solution: fl`
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

typedef Product = ({String name, double price});

int fetches = 0;
Future<List<Product>> fetchMenu() async {
  fetches++;
  await Future<void>.delayed(const Duration(milliseconds: 500));
  return [(name: 'Rye bread', price: 4.8), (name: 'Cinnamon bun', price: 2.4), (name: 'Cheesecake', price: 18)];
}

class Basket extends ChangeNotifier {
  final Map<Product, int> _amounts = {};

  Map<Product, int> get lines => Map.unmodifiable(_amounts);
  int get count => _amounts.values.fold(0, (sum, n) => sum + n);
  double get total => _amounts.entries.fold(0, (sum, e) => sum + e.key.price * e.value);

  void add(Product p) {
    _amounts[p] = (_amounts[p] ?? 0) + 1;
    notifyListeners();
  }

  void remove(Product p) {
    final n = (_amounts[p] ?? 0) - 1;
    n > 0 ? _amounts[p] = n : _amounts.remove(p);
    notifyListeners();
  }
}

void main() => runApp(ChangeNotifierProvider(
      create: (_) => Basket(),
      child: MaterialApp(
        theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.deepOrange, surface: const Color(0xFFF3EADB))),
        home: const ShopPage(),
      ),
    ));

class ShopPage extends StatefulWidget {
  const ShopPage({super.key});
  @override
  State<ShopPage> createState() => _ShopPageState();
}

class _ShopPageState extends State<ShopPage> {
  final menu = fetchMenu();

  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, box) {
          final wide = box.maxWidth >= 700;
          return Scaffold(
            appBar: AppBar(title: const Text('Little Oven')),
            body: Row(
              crossAxisAlignment: .start,
              children: [
                Expanded(child: MenuList(menu: menu)),
                if (wide) const SizedBox(width: 340, child: BasketView()),
              ],
            ),
            bottomNavigationBar: wide ? null : const BasketBar(),
          );
        },
      );
}

class MenuList extends StatelessWidget {
  const MenuList({super.key, required this.menu});
  final Future<List<Product>> menu;

  @override
  Widget build(BuildContext context) => FutureBuilder(
        future: menu,
        builder: (context, s) {
          if (s.hasError) return const Center(child: Text('We cannot reach the bakery right now.'));
          if (!s.hasData) return const Center(child: CircularProgressIndicator());
          return ListView(
            children: [
              for (final p in s.data!)
                ListTile(
                  title: Text(p.name),
                  subtitle: Text('€\${p.price.toStringAsFixed(2)}'),
                  trailing: IconButton(tooltip: 'Add \${p.name}', icon: const Icon(Icons.add), onPressed: () => context.read<Basket>().add(p)),
                ),
            ],
          );
        },
      );
}

class BasketBar extends StatelessWidget {
  const BasketBar({super.key});

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.all(12),
        child: FilledButton(
          onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const BasketPage())),
          child: Text('Basket (\${context.select((Basket b) => b.count)})'),
        ),
      );
}

class BasketPage extends StatelessWidget {
  const BasketPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(appBar: AppBar(title: const Text('Basket')), body: const BasketView());
}

class BasketView extends StatelessWidget {
  const BasketView({super.key});

  @override
  Widget build(BuildContext context) {
    final basket = context.watch<Basket>();
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: .stretch,
        children: [
          if (basket.lines.isEmpty) const Text('Your basket is empty', textAlign: .center),
          for (final MapEntry(key: p, value: n) in basket.lines.entries)
            ListTile(
              title: Text('$n × \${p.name}'),
              trailing: IconButton(tooltip: 'Remove \${p.name}', icon: const Icon(Icons.remove), onPressed: () => basket.remove(p)),
            ),
          const Divider(),
          Text('Total €\${basket.total.toStringAsFixed(2)}', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 12),
          FilledButton(onPressed: basket.lines.isEmpty ? null : () {}, child: const Text('Order')),
        ],
      ),
    );
  }
}
`,
    starterError: true,
    tests: fl`
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
bool canOrder(WidgetTester t) => t.widget<FilledButton>(find.widgetWithText(FilledButton, 'Order')).onPressed != null;
Finder button(String product, IconData icon) => find.descendant(of: find.ancestor(of: find.textContaining(product), matching: find.byType(ListTile)), matching: find.byIcon(icon)).hitTestable();
check('the menu arrives, and is asked for only once', (t) async {
  await t.pump(const Duration(milliseconds: 700));
  for (final s in ['Rye bread', 'Cinnamon bun', 'Cheesecake']) { expect(find.text(s), findsOneWidget); }
  expect(fetches, 1, reason: 'fetchMenu was called $fetches times.');
});
check('on a phone, the bar counts along', (t) async {
  expect(find.text('Basket (0)'), findsOneWidget);
  await t.tap(button('Rye bread', Icons.add)); await t.tap(button('Rye bread', Icons.add)); await t.pump(const Duration(milliseconds: 100));
  expect(find.text('Basket (2)'), findsOneWidget);
});
check('the basket page shows amounts and the total', (t) async {
  await t.tap(find.text('Basket (2)')); await t.pumpAndSettle();
  expect(find.text('2 × Rye bread'), findsOneWidget); expect(find.text('Total €9.60'), findsOneWidget); expect(canOrder(t), isTrue);
});
check('removing everything empties it and switches Order off', (t) async {
  await t.tap(button('Rye bread', Icons.remove)); await t.tap(button('Rye bread', Icons.remove)); await t.pumpAndSettle();
  expect(find.text('Your basket is empty'), findsOneWidget); expect(canOrder(t), isFalse);
});
check('the menu was still asked for only once', (t) { expect(fetches, 1); });
check('in a wide window, menu and basket stand next to each other', (t) async {
  await t.pumpWidget(ChangeNotifierProvider(create: (_) => Basket(), child: MaterialApp(home: MediaQuery(data: const MediaQueryData(size: Size(1000, 700)), child: OverflowBox(alignment: Alignment.topLeft, minWidth: 0, maxWidth: 1000, child: const SizedBox(width: 1000, child: ShopPage()))))));
  await t.pump(const Duration(milliseconds: 700));
  expect(find.text('Rye bread'), findsOneWidget); expect(find.text('Your basket is empty'), findsOneWidget); expect(find.textContaining('Basket ('), findsNothing);
});
check('no layout errors', (t) async { expect(firstError, isNull); });
`,
    hint: 'Write Basket first, then BasketView. You use BasketView twice: inside BasketPage on a phone, and next to the menu in a wide window.' }
});
(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Flutter: in which order does layout work?', options: ['Constraints go down, sizes go up, the parent sets the position', 'Children choose their position, then the parent draws', 'Sizes go down, constraints go up'], answer: 0, explain: 'A child only chooses its size within the limits it gets.' },
  { q: 'Flutter: a State object survives a rebuild because:', options: ['The element at that place keeps it', 'The widget is never replaced', 'It is saved on the phone'], answer: 0, explain: 'Widgets are replaced. Elements stay while the type and the key are the same.' },
  { q: 'Flutter: a list of 10,000 orders should be shown with:', options: ['ListView.builder', 'A Column in a scroll view', 'shrinkWrap: true'], answer: 0, explain: 'It builds only the rows near the screen.' },
  { q: 'Flutter: with provider, an onPressed handler should use:', options: ['context.read', 'context.watch', 'context.select'], answer: 0, explain: 'An event needs the object once and does not listen.' },
  { q: 'Flutter: why is the Future of a FutureBuilder kept in a field?', options: ['build runs often and would start a new request each time', 'Futures cannot be created in build', 'It makes the request faster'], answer: 0, explain: 'A new Future object also resets the builder to loading.' },
  { q: 'Flutter: stateful rows are sorted and their ticks stay behind. The repair:', options: ['A ValueKey with the id of each item', 'UniqueKey() in build', 'setState twice'], answer: 0, explain: 'With a key, the State moves with its item.' },
  { q: 'Flutter: for which website is it the wrong tool?', options: ['A recipe blog that must be found by search engines', 'A planning tool behind a login', 'The web version of a Flutter app'], answer: 0, explain: 'It draws on a canvas, so there is no text to find.' },
  { q: 'Flutter: MissingPluginException on Windows usually means:', options: ['The plugin has no code for this platform', 'The Wi-Fi is off', 'Dart is out of date'], answer: 0, explain: 'Check the platform labels on pub.dev, and plan another way.' },
  { q: 'Flutter: how do you judge the speed of an app?', options: ['In profile mode on a real phone, with DevTools', 'In debug mode in an emulator', 'By counting the widgets'], answer: 0, explain: 'Debug mode is slow on purpose.' },
  { q: 'Flutter: phone and desktop version of one app share best:', options: ['View models, repositories and services', 'Every page without a change', 'Nothing'], answer: 0, explain: 'The rules are the same, but the way of working with a mouse and keyboard is not.' }
);

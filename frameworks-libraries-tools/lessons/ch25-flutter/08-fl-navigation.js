window.LESSONS.push({
  id: 'fl-navigation',
  title: 'Navigation and deep links',
  summary: 'Moving between pages with Navigator, sending data to a page and getting an answer back, dialogs and bottom sheets, the go_router package with addresses for every page, tabs that remember where you were, and opening the right page from a link.',
  sections: [
    { heading: 'The problem', html: fm`
A tap on a product opens its page. The back button returns. That sounds simple. Then the web version needs an address for every product. A message says "Your cake is ready", with a link that has to open exactly that order. And in an app with tabs, each tab should remember where you were.

If you only think of navigation as "open this page now", these wishes are hard to add later.` },
    { heading: 'How it works', html: fm`
**Navigator: a pile of pages.** ‹push› puts a page on top, and ‹pop› takes it off again:

~~~
Navigator.push(context, MaterialPageRoute(builder: (context) => ProductPage(product: bun)));
Navigator.pop(context);
~~~

You give the new page its data through the constructor. The ‹AppBar› shows a back arrow by itself.

**An answer back.** ‹push› returns a [[futures|Future]] that completes when the page closes:

~~~
final size = await Navigator.push<String>(context, MaterialPageRoute(builder: (_) => const SizePage()));
// in SizePage: Navigator.pop(context, 'large');
~~~

‹size› is ‹null› when the user simply went back. ‹showDialog› and ‹showModalBottomSheet› work in the same way, because they are pages too.

**go_router: a page for every address.** For the web, for links and for larger apps, use the package ‹go_router›. You describe all the pages in one place:

~~~
final router = GoRouter(routes: [
  GoRoute(path: '/', builder: (context, state) => const MenuPage(), routes: [
    GoRoute(path: 'product/:id', builder: (context, state) =>
        ProductPage(id: state.pathParameters['id']!)),
  ]),
]);

MaterialApp.router(routerConfig: router)
~~~

- ‹context.go('/product/7')› goes to that address. The pages above it (here the menu) are placed below it, so "back" makes sense.
- ‹context.push('/product/7')› puts the page on top of whatever is there now.
- ‹redirect› sends people somewhere else first, for example to the login page.
- ‹StatefulShellRoute› gives each tab its own pile of pages.` },
    { heading: 'Under the hood', html: fm`
Inside a Navigator is an ‹Overlay›, a kind of Stack. Every page is an entry in it. Pages below the top one stay alive, and that is why your scroll position is still there when you come back.

‹Navigator.of(context)› looks **up** the tree for the closest Navigator. That causes a famous error: "Navigator operation requested with a context that does not include a Navigator". It happens when you use the context of the widget that contains the ‹MaterialApp›: the Navigator is below it, not above.

‹go_router› builds on a second, declarative interface of Flutter. The address decides which pages are in the pile. On the web, the address comes from the address bar. On a phone, it comes from a **deep link**. To let a link like ‹https://bakery.example/product/7› open your app, two sides have to agree. The app lists the domain (in ‹AndroidManifest.xml› and in the "Associated domains" of Xcode), and the website has a file that names the app (‹assetlinks.json› for Android, ‹apple-app-site-association› for Apple). Without that proof, any app could claim your links.` },
    { heading: 'Worked example', html: fm`
A menu, a product page and a page that does not exist, with go_router. The bar at the bottom shows the current address, as a browser would.` },
    { heading: 'In real tools', html: fm`
- **go_router** is maintained by the Flutter team and is what the documentation recommends for most apps. **auto_route** generates typed routes from annotations.
- ‹go_router_builder› makes ‹ProductRoute(id: 7).go(context)› possible, so a mistake in a path becomes a compile error.
- DevTools has a deep link checker that tells you which side of the agreement is wrong.
- Try a link on a phone: ‹adb shell am start -a android.intent.action.VIEW -d "https://bakery.example/product/7"›, or on the iOS simulator ‹xcrun simctl openurl booted "https://…"›.` },
    { heading: 'Common mistakes', html: fm`
- **Passing a whole object** as ‹extra› to a page that must also open from a link. A link has only text in it. Pass the id and load the product.
- **Using ‹context› after an ‹await›** without checking ‹if (!context.mounted) return;›.
- **‹push› to go back to the home page.** The pile grows forever. Use ‹go› or ‹popUntil›.
- **The MaterialApp and the first page in the same widget**, which gives the error about the missing Navigator.
- **Forgetting what the user sees after a deep link and "back".** They expect the page above it, not an empty screen.` },
    { heading: 'Best practices', html: fm`
- A small app for phones only: ‹Navigator› is fine. Web, links or tabs: start with ‹go_router›.
- Choose addresses as if they were for a website: ‹/orders/42›, not ‹/OrderDetailPage?arg=42›.
- Keep all paths in one file.
- Show a friendly page for unknown addresses (‹errorBuilder›).
- Ask "are you sure?" with ‹PopScope› only when real work would be lost.` }
  ],
  phones: [
    { id: 'fl-navigation-router', title: 'A small shop with addresses',
      brief: 'Tap a product, go back, and try the link to a page that does not exist.',
      code: fl`
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

const products = {'1': 'Sourdough', '2': 'Croissant', '3': 'Birthday cake'};

final router = GoRouter(
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => const MenuPage(),
      routes: [
        GoRoute(path: 'product/:id', builder: (context, state) => ProductPage(id: state.pathParameters['id']!)),
      ],
    ),
  ],
  errorBuilder: (context, state) => MessagePage(text: 'There is no page \${state.uri}'),
);

void main() => runApp(MaterialApp.router(
      routerConfig: router,
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
    ));

class MenuPage extends StatelessWidget {
  const MenuPage({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Menu')),
        bottomNavigationBar: const AddressBar(),
        body: ListView(
          children: [
            for (final MapEntry(key: id, value: name) in products.entries)
              ListTile(title: Text(name), trailing: const Icon(Icons.chevron_right), onTap: () => context.go('/product/$id')),
            TextButton(onPressed: () => context.go('/product/99'), child: const Text('A product that is sold out')),
            TextButton(onPressed: () => context.go('/jobs'), child: const Text('A page that does not exist')),
          ],
        ),
      );
}

class ProductPage extends StatelessWidget {
  const ProductPage({super.key, required this.id});
  final String id;

  @override
  Widget build(BuildContext context) {
    final name = products[id];
    if (name == null) return const MessagePage(text: 'Sorry, we no longer make this.');
    return Scaffold(
      appBar: AppBar(title: Text(name)),
      bottomNavigationBar: const AddressBar(),
      body: const Center(child: Icon(Icons.bakery_dining, size: 140, color: Colors.teal)),
    );
  }
}

class MessagePage extends StatelessWidget {
  const MessagePage({super.key, required this.text});
  final String text;

  @override
  Widget build(BuildContext context) => Scaffold(
        bottomNavigationBar: const AddressBar(),
        body: Center(
          child: Column(
            mainAxisSize: .min,
            children: [Text(text), TextButton(onPressed: () => context.go('/'), child: const Text('To the menu'))],
          ),
        ),
      );
}

class AddressBar extends StatelessWidget {
  const AddressBar({super.key});

  @override
  Widget build(BuildContext context) => Container(
        color: const Color(0xFF3B3430),
        padding: const EdgeInsets.all(12),
        child: Text('bakery.example\${GoRouterState.of(context).uri}', style: const TextStyle(color: Color(0xFFF3E6D2))),
      );
}
`, tryit: ['Add <code>initialLocation: \'/product/2\'</code> to the router, as if the app was opened by a link. The back arrow still leads to the menu.', 'Add a route <code>/about</code>.'] }
  ],
  recap: [
    'Navigator is a pile: push puts a page on top, pop takes it off and can give an answer back.',
    'Dialogs and bottom sheets are pages too.',
    'go_router connects addresses to pages, for the web, for links and for tabs.',
    'Pass ids in an address, not objects.',
    'A verified deep link needs the app and the website to name each other.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-navigation-x1', title: 'Choose a size and come back',
      instructions: fm`
The button should open a page to choose the size of a cake.

- ‹Choose a size› opens ‹SizePage› with ‹Navigator.push›.
- ‹SizePage› has two ‹ListTile›s, ‹Small› and ‹Large›. A tap goes back with that word as the answer.
- The first page shows ‹Size: Large› after choosing Large.
- If the user goes back without choosing, the text stays as it was. It starts as ‹Size: none›.`,
      starter: fl`
${flApp('CakePage()', 'pink')}

class CakePage extends StatefulWidget {
  const CakePage({super.key});
  @override
  State<CakePage> createState() => _CakePageState();
}

class _CakePageState extends State<CakePage> {
  String size = 'none';

  Future<void> choose() async {
    // open SizePage and wait for the answer
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Cake')),
      body: Center(
        child: Column(
          mainAxisSize: .min,
          children: [Text('Size: $size'), FilledButton(onPressed: choose, child: const Text('Choose a size'))],
        ),
      ),
    );
  }
}

class SizePage extends StatelessWidget {
  const SizePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(appBar: AppBar(title: const Text('Which size?')), body: const Placeholder());
  }
}
`,
      solution: fl`
${flApp('CakePage()', 'pink')}

class CakePage extends StatefulWidget {
  const CakePage({super.key});
  @override
  State<CakePage> createState() => _CakePageState();
}

class _CakePageState extends State<CakePage> {
  String size = 'none';

  Future<void> choose() async {
    final answer = await Navigator.push<String>(context, MaterialPageRoute(builder: (_) => const SizePage()));
    if (answer == null || !mounted) return;
    setState(() => size = answer);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Cake')),
      body: Center(
        child: Column(
          mainAxisSize: .min,
          children: [Text('Size: $size'), FilledButton(onPressed: choose, child: const Text('Choose a size'))],
        ),
      ),
    );
  }
}

class SizePage extends StatelessWidget {
  const SizePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Which size?')),
      body: ListView(
        children: [
          for (final s in ['Small', 'Large']) ListTile(title: Text(s), onTap: () => Navigator.pop(context, s)),
        ],
      ),
    );
  }
}
`,
      tests: fl`
Future<void> open(WidgetTester t) async { await t.tap(find.text('Choose a size')); await t.pumpAndSettle(); }
check('the button opens the page with both sizes', (t) async {
  await open(t);
  expect(find.widgetWithText(ListTile, 'Small'), findsOneWidget); expect(find.widgetWithText(ListTile, 'Large'), findsOneWidget);
});
check('going back without choosing changes nothing', (t) async {
  await t.tap(find.byType(BackButton)); await t.pumpAndSettle();
  expect(find.text('Size: none'), findsOneWidget);
});
check('Large comes back as the answer', (t) async {
  await open(t); await t.tap(find.text('Large')); await t.pumpAndSettle();
  expect(find.text('Size: Large'), findsOneWidget); expect(find.byType(SizePage), findsNothing);
});
check('and Small after it', (t) async {
  await open(t); await t.tap(find.text('Small')); await t.pumpAndSettle();
  expect(find.text('Size: Small'), findsOneWidget);
});
`,
      hint: 'final answer = await Navigator.push<String>(context, MaterialPageRoute(builder: (_) => const SizePage())); and in the other page: Navigator.pop(context, \'Large\').' },
    { kind: 'flutter', id: 'fl-navigation-x2', title: 'Guard the kitchen',
      instructions: fm`
This app uses go_router. The kitchen page is only for people who are logged in.

- Add a route ‹/orders/:id› that shows ‹OrderPage› with the id from the address.
- Add a ‹redirect› to the router: whoever goes to ‹/kitchen› while ‹loggedIn› is false, ends up on ‹/login›. All other addresses are left alone (return ‹null›).`,
      starter: fl`
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

bool loggedIn = false;

final router = GoRouter(
  routes: [
    GoRoute(path: '/', builder: (context, state) => const HomePage()),
    GoRoute(path: '/login', builder: (context, state) => const SimplePage('Please log in')),
    GoRoute(path: '/kitchen', builder: (context, state) => const SimplePage('In the kitchen')),
  ],
);

void main() => runApp(MaterialApp.router(routerConfig: router));

class HomePage extends StatelessWidget {
  const HomePage({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFF3EADB),
        body: Center(
          child: Column(
            mainAxisSize: .min,
            children: [
              FilledButton(onPressed: () => context.go('/kitchen'), child: const Text('Kitchen')),
              FilledButton(onPressed: () => context.go('/orders/42'), child: const Text('Order 42')),
            ],
          ),
        ),
      );
}

class OrderPage extends StatelessWidget {
  const OrderPage({super.key, required this.id});
  final String id;
  @override
  Widget build(BuildContext context) => SimplePage('Order number $id');
}

class SimplePage extends StatelessWidget {
  const SimplePage(this.text, {super.key});
  final String text;
  @override
  Widget build(BuildContext context) => Scaffold(backgroundColor: const Color(0xFFF3EADB), body: Center(child: Text(text)));
}
`,
      solution: fl`
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

bool loggedIn = false;

final router = GoRouter(
  redirect: (context, state) => state.matchedLocation == '/kitchen' && !loggedIn ? '/login' : null,
  routes: [
    GoRoute(path: '/', builder: (context, state) => const HomePage()),
    GoRoute(path: '/login', builder: (context, state) => const SimplePage('Please log in')),
    GoRoute(path: '/kitchen', builder: (context, state) => const SimplePage('In the kitchen')),
    GoRoute(path: '/orders/:id', builder: (context, state) => OrderPage(id: state.pathParameters['id']!)),
  ],
);

void main() => runApp(MaterialApp.router(routerConfig: router));

class HomePage extends StatelessWidget {
  const HomePage({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFF3EADB),
        body: Center(
          child: Column(
            mainAxisSize: .min,
            children: [
              FilledButton(onPressed: () => context.go('/kitchen'), child: const Text('Kitchen')),
              FilledButton(onPressed: () => context.go('/orders/42'), child: const Text('Order 42')),
            ],
          ),
        ),
      );
}

class OrderPage extends StatelessWidget {
  const OrderPage({super.key, required this.id});
  final String id;
  @override
  Widget build(BuildContext context) => SimplePage('Order number $id');
}

class SimplePage extends StatelessWidget {
  const SimplePage(this.text, {super.key});
  final String text;
  @override
  Widget build(BuildContext context) => Scaffold(backgroundColor: const Color(0xFFF3EADB), body: Center(child: Text(text)));
}
`,
      tests: fl`
Future<void> to(WidgetTester t, String a) async { router.go(a); await t.pumpAndSettle(); }
check('an order opens by its number', (t) async {
  await t.tap(find.text('Order 42')); await t.pumpAndSettle();
  expect(find.text('Order number 42'), findsOneWidget);
  await to(t, '/orders/7'); expect(find.text('Order number 7'), findsOneWidget);
});
check('without a login the kitchen leads to /login', (t) async {
  loggedIn = false; await to(t, '/kitchen');
  expect(find.text('Please log in'), findsOneWidget);
});
check('with a login the kitchen opens', (t) async {
  await to(t, '/'); loggedIn = true; await to(t, '/kitchen');
  expect(find.text('In the kitchen'), findsOneWidget);
});
check('other addresses are left alone', (t) async {
  loggedIn = false; await to(t, '/');
  expect(find.text('Kitchen'), findsOneWidget);
});
`,
      hint: 'redirect: (context, state) => … returns the new address or null. state.matchedLocation is the address someone wants to go to.' }
  ],
  quiz: [
    { q: 'What does Navigator.pop(context, \'large\') do?', options: ['Closes the page and gives \'large\' to the code that opened it', 'Opens the page called large', 'Closes the app'], answer: 0, explain: 'push returned a Future, and this completes it.' },
    { q: 'A page must also open from a link. What do you pass to it?', options: ['An id in the address', 'The whole object as extra', 'A global variable'], answer: 0, explain: 'There is only text in a link.' },
    { q: 'context.go(\'/product/7\') differs from push because:', options: ['go sets the whole pile by the address, push adds on top', 'go is faster', 'push only works on Android'], answer: 0, explain: 'After go, "back" leads to the page above it in the route tree.' },
    { q: 'Why does the website need a file that names your app?', options: ['To prove that the app may open the links of this domain', 'To make the app load faster', 'For the icon'], answer: 0, explain: 'Otherwise any app could take over your links.' },
    { q: '"…a context that does not include a Navigator" means:', options: ['Your context is above the MaterialApp', 'You forgot to import Navigator', 'The page has no Scaffold'], answer: 0, explain: 'of(context) looks up. Move the page into its own widget below MaterialApp.' }
  ],
  project: { kind: 'flutter', id: 'fl-navigation-project', title: 'Tabs that remember',
    instructions: fm`
Build an app with two tabs that keep their state.

- A ‹NavigationBar› with the destinations ‹Menu› and ‹Basket›.
- The ‹Menu› tab shows a list of ‹Bread 1› to ‹Bread 50›. A tap on a bread adds it to the basket.
- The ‹Basket› tab shows the breads that were added, or ‹Your basket is empty›.
- When you scroll down in the menu, look at the basket and come back, the menu is still at the same position. Tip: ‹IndexedStack›.`,
    starter: fl`
${flApp('HomePage()', 'deepOrange')}

class HomePage extends StatefulWidget {
  const HomePage({super.key});
  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final basket = <String>[];

  @override
  Widget build(BuildContext context) {
    return const Scaffold(body: Placeholder());
  }
}
`,
    solution: fl`
${flApp('HomePage()', 'deepOrange')}

class HomePage extends StatefulWidget {
  const HomePage({super.key});
  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final basket = <String>[];
  int tab = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: tab,
        children: [
          ListView.builder(
            itemCount: 50,
            itemBuilder: (context, i) => ListTile(
              title: Text('Bread \${i + 1}'),
              trailing: const Icon(Icons.add),
              onTap: () => setState(() => basket.add('Bread \${i + 1}')),
            ),
          ),
          basket.isEmpty
              ? const Center(child: Text('Your basket is empty'))
              : ListView(children: [for (final b in basket) ListTile(leading: const Icon(Icons.shopping_basket), title: Text(b))]),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: tab,
        onDestinationSelected: (i) => setState(() => tab = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.menu_book), label: 'Menu'),
          NavigationDestination(icon: Icon(Icons.shopping_basket), label: 'Basket'),
        ],
      ),
    );
  }
}
`,
    tests: fl`
Future<void> tab(WidgetTester t, String s) async { await t.tap(find.descendant(of: find.byType(NavigationBar), matching: find.text(s))); await t.pumpAndSettle(); }
check('it starts with the menu', (t) async { expect(find.byType(NavigationBar), findsOneWidget); expect(find.text('Bread 1'), findsOneWidget); });
check('the basket is empty first', (t) async { await tab(t, 'Basket'); expect(find.text('Your basket is empty'), findsOneWidget); expect(find.text('Bread 1').hitTestable(), findsNothing); });
check('a tap adds a bread', (t) async {
  await tab(t, 'Menu'); await t.tap(find.text('Bread 2').hitTestable()); await t.pumpAndSettle();
  await tab(t, 'Basket');
  expect(find.text('Your basket is empty'), findsNothing); expect(find.text('Bread 2').hitTestable(), findsOneWidget);
});
check('the menu remembers its position', (t) async {
  await tab(t, 'Menu');
  await t.drag(find.text('Bread 5').hitTestable(), const Offset(0, -400)); await t.pumpAndSettle();
  expect(find.text('Bread 1').hitTestable(), findsNothing);
  await tab(t, 'Basket'); await tab(t, 'Menu');
  expect(find.text('Bread 1').hitTestable(), findsNothing, reason: 'The list jumped back to the top.');
});
`,
    hint: 'IndexedStack keeps all its children alive and shows only one. If you choose with tab == 0 ? … : …, the other list is thrown away.' }
});

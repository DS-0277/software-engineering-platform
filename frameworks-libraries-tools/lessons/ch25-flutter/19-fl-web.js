window.LESSONS.push({
  id: 'fl-web',
  title: 'Flutter for the web',
  summary: 'When Flutter fits a website and when plain HTML is better, how the app is drawn in the browser, WebAssembly and JavaScript builds, addresses and the back button, search engines and screen readers, browser features, embedding in an existing page, download size and hosting.',
  sections: [
    { heading: 'The problem', html: fm`
The phone app is ready, and your colleague says: "Then the website is finished too, isn't it?" You run ‹flutter build web›, and it works. But the first visit takes four seconds, search engines do not find the menu, Ctrl+F finds nothing, and the back button leaves the shop.

The web is a platform with its own habits. Flutter can do a great job there, if you know which kind of site it is made for.` },
    { heading: 'How it works', html: fm`
**First ask whether it fits.**

<table><tr><th>A good fit for Flutter</th><th>Better in HTML (or a web framework)</th></tr><tr><td>Tools that people work in: a dashboard, an editor, a planning tool</td><td>Blogs, news, documentation, product pages</td></tr><tr><td>The web version of an existing Flutter app</td><td>Pages that must be found by search engines</td></tr><tr><td>Pages behind a login</td><td>A small page that must open in one second, everywhere</td></tr><tr><td>Lots of graphics, drag and drop, animation</td><td>Mostly text, forms and links</td></tr></table>

The Flutter team says so itself: for pages full of text, plain HTML is the right choice. **Many shops use both**: the public pages in HTML, and the app under ‹app.bakery.example› in Flutter. If you want to stay with Dart for HTML pages, look at **Jaspr**. It makes real HTML with a style of writing that looks like Flutter.

**Run and build:**

~~~
$ flutter run -d chrome              # with hot reload
$ flutter build web                  # JavaScript, for all modern browsers
$ flutter build web --wasm           # WebAssembly, with JavaScript as the plan B
~~~

The result is a folder, ‹build/web›, with ordinary files. Any web server can host it.

**Addresses.** By default there is a hash in them: ‹bakery.example/#/product/7›. For clean addresses, call ‹usePathUrlStrategy()› before ‹runApp›, and tell the server to answer every unknown path with ‹index.html›. ‹go_router› (lesson [[#fl-navigation|25.8]]) then connects the address bar, the back button and your pages.

**Browser features.** Use ‹package:web› and ‹dart:js_interop›, as described in [[web-dart|Dart on the web]]. The old ‹dart:html› is deprecated and does not work with WebAssembly.` },
    { heading: 'Under the hood', html: fm`
Flutter does not turn widgets into HTML. The page contains one large **canvas**, and Flutter draws every letter on it, as it does on a phone. The drawing engine comes along as a WebAssembly file of more than a megabyte. This explains nearly everything that is different from a normal website:

- **First visit.** Engine, your code and fonts must arrive before anything can be seen. Show something in ‹index.html› until then. After that, the browser keeps the files.
- **Search engines** see an almost empty page.
- **Ctrl+F, translating the page, and marking text** do not work by themselves. ‹SelectionArea› around your page brings back selecting and copying.
- **Screen readers.** Flutter can place invisible HTML elements over the canvas. On the web this is only switched on when somebody asks for it (a hidden button), to save time. ‹SemanticsBinding.instance.ensureSemantics()› switches it on for everybody.

**JavaScript or WebAssembly?** The compiler can make both. With ‹--wasm›, your Dart code becomes a compact WebAssembly program that starts and draws faster. All current browsers can run it. An older one automatically gets the JavaScript version. For drawing in a second thread, the server has to send two extra headers (‹Cross-Origin-Opener-Policy› and ‹Cross-Origin-Embedder-Policy›).

**What does not exist here:** isolates, files (‹dart:io›), and plugins without web support. And the browser decides: camera and clipboard need HTTPS and a yes from the user, and requests to other servers need CORS.` },
    { heading: 'Worked example', html: fm`
A menu whose state lives in the address. When you choose a filter, the address changes. So a customer can send the link of "sweet, with nuts" to a friend, reload the page, and use the back button. That is what people expect on the web.

This example shows the address in a bar of its own, because the app runs inside this lesson page.` },
    { heading: 'In real tools', html: fm`
- **Hosting**: Firebase Hosting, Cloudflare Pages, Netlify, GitHub Pages. For a subfolder: ‹flutter build web --base-href /shop/›.
- **Embedding.** An existing site can show Flutter in one element of its page, for example a cake designer in a normal HTML shop. You give ‹hostElement› to the loader. Several views on one page are possible too, and the two sides talk through JavaScript functions.
- **HtmlElementView** does the opposite: it places a video, a map or a payment form in HTML inside your Flutter page.
- **Deferred loading** splits the app: ‹import 'admin.dart' deferred as admin;› and ‹await admin.loadLibrary();›. Customers never download the pages for staff.
- ‹flutter build web --analyze-size› is not available for the web. Look at ‹build/web› and the Network tab of the browser instead.
- **PWA**: with ‹manifest.json› the app can be installed from the browser (lesson [[#pwaapps|24.6]]).` },
    { heading: 'Common mistakes', html: fm`
- **Flutter for a blog**, and then months of work to imitate what HTML gives for free.
- **State that is not in the address.** After a reload, the user starts again.
- **404 after a reload** of ‹/product/7›: the server does not know that path. Send ‹index.html› for all of them.
- **Old versions in the cache.** Let the browser always check ‹index.html›, ‹flutter_bootstrap.js› and ‹main.dart.js› for a newer version (‹Cache-Control: no-cache›).
- **A phone page stretched to 1,900 pixels.**
- **‹import 'dart:io'›** somewhere in shared code. On the web, it fails when it is used.` },
    { heading: 'Best practices', html: fm`
- Decide page by page: does it have to be found? HTML. Do people work in it? Flutter.
- Measure the first visit on a slow phone with 4G, not on your office network.
- Keep it light: few fonts, compressed pictures, deferred loading.
- Every state that is worth sharing has an address.
- Test in Chrome, Safari and Firefox, with a mouse, a finger and the Tab key.` }
  ],
  phones: [{
    id: 'fl-web-address', title: 'The address is the state', device: 'desktop', sizes: true,
    brief: 'Choose filters and watch the address. <b>Back</b> goes to the previous choice, as in a browser.',
    code: fl`
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

const breads = [
  (name: 'Cinnamon bun', kind: 'sweet', nuts: false),
  (name: 'Walnut bread', kind: 'savoury', nuts: true),
  (name: 'Rye bread', kind: 'savoury', nuts: false),
  (name: 'Almond croissant', kind: 'sweet', nuts: true),
  (name: 'Cheese roll', kind: 'savoury', nuts: false),
  (name: 'Hazelnut cookie', kind: 'sweet', nuts: true),
];

final history = <String>[];
final router = GoRouter(
  initialLocation: '/menu',
  routes: [
    GoRoute(
      path: '/menu',
      builder: (context, state) => MenuPage(
        kind: state.uri.queryParameters['kind'],
        nuts: state.uri.queryParameters['nuts'] == 'yes',
      ),
    ),
  ],
);

void main() => runApp(MaterialApp.router(
      routerConfig: router,
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.blue, surface: const Color(0xFFF3EADB))),
    ));

class MenuPage extends StatelessWidget {
  const MenuPage({super.key, this.kind, required this.nuts});
  final String? kind;
  final bool nuts;

  void show({String? kind, required bool nuts}) {
    history.add('\${router.state.uri}');
    final query = {'kind': ?kind, if (nuts) 'nuts': 'yes'};
    router.go(Uri(path: '/menu', queryParameters: query.isEmpty ? null : query).toString());
  }

  @override
  Widget build(BuildContext context) {
    final shown = [for (final b in breads) if ((kind == null || b.kind == kind) && (!nuts || b.nuts)) b];
    return Scaffold(
      body: SelectionArea(                             // text can be marked and copied
        child: Column(
          crossAxisAlignment: .start,
          children: [
            Container(
              color: const Color(0xFFE2CDB0),
              padding: const EdgeInsets.all(8),
              child: Row(
                children: [
                  IconButton(tooltip: 'Back', icon: const Icon(Icons.arrow_back), onPressed: history.isEmpty ? null : () => router.go(history.removeLast())),
                  Expanded(child: Text('https://bakery.example\${GoRouterState.of(context).uri}')),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(20),
              child: Wrap(
                spacing: 8,
                children: [
                  for (final k in ['sweet', 'savoury'])
                    FilterChip(label: Text(k), selected: k == kind, onSelected: (on) => show(kind: on ? k : null, nuts: nuts)),
                  FilterChip(label: const Text('with nuts'), selected: nuts, onSelected: (on) => show(kind: kind, nuts: on)),
                ],
              ),
            ),
            Expanded(
              child: GridView.extent(
                maxCrossAxisExtent: 260,
                childAspectRatio: 2,
                padding: const EdgeInsets.all(20),
                mainAxisSpacing: 12,
                crossAxisSpacing: 12,
                children: [
                  for (final b in shown)
                    Card(margin: .zero, color: b.kind == 'sweet' ? const Color(0xFFF6D3CF) : const Color(0xFFDDE3BE), child: Center(child: Text(b.name))),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
`,
    tryit: ['Change <code>initialLocation</code> to <code>\'/menu?kind=sweet&amp;nuts=yes\'</code>, as if a friend had sent you this link.', 'Try to mark a name with the mouse. Then remove the <code>SelectionArea</code> and try again.']
  }],
  recap: [
    'Flutter on the web is for apps that people work in, not for pages full of text.',
    'Everything is drawn on one canvas, so search, selecting and screen readers need attention.',
    '--wasm starts and draws faster, with JavaScript for older browsers.',
    'State worth sharing belongs in the address, and the server answers all paths with index.html.',
    'You can also embed Flutter in one part of an existing website.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-web-x1', title: 'A search that can be shared', device: 'desktop', sizes: true,
      instructions: fm`
Move the search text into the address:

- ‹/recipes?q=bun› opens the page with the search ‹bun›: the text field contains ‹bun›, and only matching recipes are shown (upper and lower case do not matter).
- When the user types, the address changes: ‹/recipes?q=rye›.
- An empty field gives ‹/recipes›, without a question mark.`,
      starter: fl`
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

const recipes = ['Rye bread', 'Rye crackers', 'Cinnamon bun', 'Burger bun', 'Cheesecake'];

final router = GoRouter(
  initialLocation: '/recipes?q=bun',
  routes: [GoRoute(path: '/recipes', builder: (context, state) => const RecipesPage(q: ''))],
);

void main() => runApp(MaterialApp.router(
      routerConfig: router,
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
    ));

class RecipesPage extends StatefulWidget {
  const RecipesPage({super.key, required this.q});
  final String q;
  @override
  State<RecipesPage> createState() => _RecipesPageState();
}

class _RecipesPageState extends State<RecipesPage> {
  late final text = TextEditingController(text: widget.q);

  @override
  void dispose() {
    text.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Column(
          children: [
            Padding(padding: const EdgeInsets.all(20), child: TextField(controller: text, decoration: const InputDecoration(labelText: 'Search'))),
            for (final r in recipes) ListTile(title: Text(r)),
          ],
        ),
      );
}
`,
      solution: fl`
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

const recipes = ['Rye bread', 'Rye crackers', 'Cinnamon bun', 'Burger bun', 'Cheesecake'];

final router = GoRouter(
  initialLocation: '/recipes?q=bun',
  routes: [
    GoRoute(path: '/recipes', builder: (context, state) => RecipesPage(q: state.uri.queryParameters['q'] ?? '')),
  ],
);

void main() => runApp(MaterialApp.router(
      routerConfig: router,
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
    ));

class RecipesPage extends StatefulWidget {
  const RecipesPage({super.key, required this.q});
  final String q;
  @override
  State<RecipesPage> createState() => _RecipesPageState();
}

class _RecipesPageState extends State<RecipesPage> {
  late final text = TextEditingController(text: widget.q);

  @override
  void dispose() {
    text.dispose();
    super.dispose();
  }

  void search(String q) =>
      context.go(Uri(path: '/recipes', queryParameters: q.isEmpty ? null : {'q': q}).toString());

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(20),
              child: TextField(controller: text, onChanged: search, decoration: const InputDecoration(labelText: 'Search')),
            ),
            for (final r in recipes)
              if (r.toLowerCase().contains(widget.q.toLowerCase())) ListTile(title: Text(r)),
          ],
        ),
      );
}
`,
      tests: fl`
String address() => router.state.uri.toString();
check('the link /recipes?q=bun shows two recipes', (t) async {
  expect(find.byType(ListTile), findsNWidgets(2)); expect(find.text('Cinnamon bun'), findsOneWidget);
  expect(t.widget<TextField>(find.byType(TextField)).controller!.text, 'bun');
});
check('typing changes the address and the list', (t) async {
  await t.enterText(find.byType(TextField), 'rye'); await t.pumpAndSettle();
  expect(address(), '/recipes?q=rye'); expect(find.byType(ListTile), findsNWidgets(2)); expect(find.text('Rye crackers'), findsOneWidget);
});
check('an empty field gives /recipes and all recipes', (t) async {
  await t.enterText(find.byType(TextField), ''); await t.pumpAndSettle();
  expect(address(), '/recipes'); expect(find.byType(ListTile), findsNWidgets(5));
});
check('strange characters are safe', (t) async {
  await t.enterText(find.byType(TextField), 'a&b'); await t.pumpAndSettle();
  expect(router.state.uri.queryParameters['q'], 'a&b', reason: 'Build the address with Uri(...), not by joining texts.');
});
`,
      hint: 'Read: state.uri.queryParameters[\'q\'] ?? \'\'. Write: context.go(Uri(path: \'/recipes\', queryParameters: {\'q\': q}).toString()). Filter by widget.q.' },
    { kind: 'scenario', type: 'sort', id: 'fl-web-x2', title: 'Flutter or HTML?',
      instructions: '<p>The bakery needs these parts of its website. What do you suggest?</p>',
      buckets: ['Flutter', 'HTML or a web framework'],
      items: [
        { text: 'The recipe blog that brings in customers through search engines', bucket: 'HTML or a web framework', why: 'It must be found, and it is mostly text.' },
        { text: 'The planning tool for shifts, with drag and drop', bucket: 'Flutter', why: 'People work in it, behind a login.' },
        { text: 'The customer app that already exists for phones, now also in the browser', bucket: 'Flutter', why: 'One codebase, and the users know it.' },
        { text: 'Opening hours and the address', bucket: 'HTML or a web framework', why: 'It must open at once, and be found.' },
        { text: 'A designer for wedding cakes with layers, colours and a live picture', bucket: 'Flutter', why: 'Lots of graphics. It can be embedded in the HTML shop.' },
        { text: 'The legal pages', bucket: 'HTML or a web framework', why: 'Text that people search in, print and translate.' }
      ], hint: 'Does it have to be found, or do people work in it?' },
    { kind: 'scenario', type: 'choice', id: 'fl-web-x3', title: '404 after a reload',
      instructions: '<p>With <code>usePathUrlStrategy()</code>, everything works while you click through the app. When you reload <code>/product/7</code>, the server answers with 404. Why?</p>',
      options: [
        { text: 'The server looks for a file with that name: tell it to answer unknown paths with index.html', why: 'While you click, the app changes the address by itself and never asks the server. A reload does ask.' },
        { text: 'go_router has no route for it', why: 'It has: clicking there worked. And a 404 of the server comes before your app is even started.' },
        { text: 'WebAssembly is switched off', why: 'That has nothing to do with addresses.' },
        { text: 'The browser has an old version', why: 'Then you would see an old app, not a 404.' }
      ], answer: 0, hint: 'Who answers when you press reload: the app or the server?' }
  ],
  quiz: [
    { q: 'What does Flutter put on a web page?', options: ['A canvas that it draws on', 'One div for each widget', 'An image from the server'], answer: 0, explain: 'That is why an app looks the same as on a phone, and why search engines find no text.' },
    { q: 'For which site is Flutter the wrong choice?', options: ['A news blog', 'A dashboard for staff', 'The web version of a Flutter app'], answer: 0, explain: 'Text that must be found and read quickly belongs in HTML.' },
    { q: 'What does --wasm do in an older browser?', options: ['It falls back to the JavaScript version', 'It shows an error', 'It draws nothing'], answer: 0, explain: 'The build contains both.' },
    { q: 'Users cannot mark and copy text. What helps?', options: ['SelectionArea', 'HtmlElementView for each text', 'A larger font'], answer: 0, explain: 'It makes all the texts below it selectable.' },
    { q: 'You want to show a Flutter cake designer in an existing HTML shop:', options: ['Embed it in one element of the page (hostElement)', 'Rewrite the shop in Flutter', 'It is not possible'], answer: 0, explain: 'The loader draws the app inside the element that you give it.' }
  ],
  project: { kind: 'decision', id: 'fl-web-project', title: 'Plan the web version',
    instructions: '<p>The bakery wants everything on the web: a public site, ordering for customers and planning for staff. Decide what is built with what, and how it fits together.</p>',
    prompts: [{ label: 'Which parts are HTML, which are Flutter, and why?', rows: 4 }, { label: 'How do the addresses look?', rows: 3 }, { label: 'How do you keep the first visit fast?', rows: 3 }, { label: 'What do you check for people with a screen reader or without a mouse?', rows: 3 }],
    checklist: ['Pages that must be found are HTML.', 'Every state worth sharing has an address.', 'There are at least two concrete measures for the first visit.', 'Semantics and the keyboard are covered.'],
    model: '<p>bakery.example in HTML: start page, opening hours, recipes, products with a short description. app.bakery.example in Flutter: ordering and planning, built with --wasm. Addresses: /menu?kind=sweet, /order/42, /staff/week/18. Fast: a light start screen in index.html, one font, pictures at the right size, and the pages for staff loaded with deferred. The server sends index.html for unknown paths and never caches it. ensureSemantics is on, all actions work with Tab and Enter, and text is inside a SelectionArea.</p>',
    hint: 'Begin with the question from the lesson for each part: found, or worked in?' }
});

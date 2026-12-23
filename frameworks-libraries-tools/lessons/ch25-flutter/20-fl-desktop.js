window.LESSONS.push({
  id: 'fl-desktop',
  title: 'Flutter for Windows, macOS and Linux',
  summary: 'Building real desktop programs: what you need for each system, windows that change their size, menus and keyboard shortcuts, hover, right click and tooltips, files and drag and drop, and what goes into an installer.',
  sections: [
    { heading: 'The problem', html: fm`
You start the phone app on Windows, and it runs. It also looks silly: three huge buttons in a window of 1,900 pixels, a menu behind three lines in the corner, and to delete something you have to swipe with the mouse. The baker at the counter types all day and wants to press F2, not hunt for a round button.

The code can be shared. The way people work cannot: a mouse, a keyboard, large screens and several windows ask for another design.` },
    { heading: 'How it works', html: fm`
**Add the desktop to a project** and run it. You can only build for the system that you are working on:

~~~
$ flutter create --platforms=windows,macos,linux .
$ flutter run -d windows
$ flutter build windows        # build/windows/x64/runner/Release/
~~~

<table><tr><th>For</th><th>You need</th></tr><tr><td>Windows</td><td>Visual Studio with "Desktop development with C++" (that is not VS Code)</td></tr><tr><td>macOS</td><td>Xcode, on a Mac</td></tr><tr><td>Linux</td><td>clang, CMake, ninja and the GTK 3 development files</td></tr></table>

**Room.** Show more at the same time: navigation at the side (‹NavigationRail›), a list, and the details next to it. A window can also be 400 pixels wide, so keep the ‹LayoutBuilder› from lesson [[#fl-themes|25.7]].

**Keyboard.** Two layers belong together:

~~~
CallbackShortcuts(
  bindings: {
    const SingleActivator(LogicalKeyboardKey.keyN, control: true): newOrder,
    const SingleActivator(LogicalKeyboardKey.delete): deleteSelected,
  },
  child: Focus(autofocus: true, child: page),
)
~~~

For larger apps, ‹Shortcuts› (a key means an *intent*) and ‹Actions› (what an intent does here) separate the two. On a Mac it is ‹meta: true› (the Cmd key) instead of ‹control›.

**Mouse.** ‹Tooltip› explains an icon. Buttons and ‹InkWell› react to hovering by themselves, and for other things there is ‹MouseRegion›. ‹GestureDetector(onSecondaryTapUp: …)› is the right click, and ‹MenuAnchor› opens a menu at that point. Scroll bars appear by themselves.

**Menus.** ‹MenuBar› draws a menu bar inside your window (Windows, Linux). ‹PlatformMenuBar› fills the one at the top of the screen on a Mac.` },
    { heading: 'Under the hood', html: fm`
In the folder ‹windows/› there is a small C++ program that opens a window and hands it to the Flutter engine. On macOS it is a Swift program, on Linux a C++ program with GTK. You need to look there for the icon, the title, and the first size of the window.

A desktop build is not one file. It is a folder: the program, ‹flutter_windows.dll›, the DLLs of plugins, and ‹data/› with your compiled code, pictures and fonts. **All of it must go into the installer.** If you copy only the ‹.exe›, it does not start.

**Focus** is what makes keys arrive. A key press goes to the widget that has the focus, and from there upwards until somebody handles it. That is why a shortcut works only when the focus is somewhere below it, and why ‹Focus(autofocus: true)› belongs in the example above. When a shortcut "sometimes" does not work, print ‹FocusManager.instance.primaryFocus›.

**Files.** ‹dart:io› works fully on the desktop: ‹File›, ‹Directory›, ‹Process› ([[io|Dart course]]). On macOS an app from the App Store lives in a **sandbox**. It may only read files that the user chose, or for which there is an entitlement. For the network it also needs one: ‹com.apple.security.network.client›. If requests fail only in the finished Mac app, this is the first thing to check.` },
    { heading: 'Worked example', html: fm`
The lab: the order list of the counter, as a desktop app. Try it as you would a program on your computer:

- click on an order, then use the **arrow keys** to walk through the list,
- **right click** on an order opens a menu,
- **Delete** removes the chosen order, and **Ctrl+N** makes a new one (or press the button, because the browser may keep Ctrl+N for itself),
- make the window narrow with the buttons at the top, and the details move away.` },
    { heading: 'In real tools', html: fm`
- **window_manager** sets the size, title and position of the window, and can ask before it closes. **tray_manager** puts an icon next to the clock.
- **file_selector** opens the "Open" and "Save" windows of the system. **desktop_drop** accepts files that are dragged into the window.
- **fluent_ui**, **macos_ui** and **yaru** imitate the look of Windows, macOS and Ubuntu.
- **Installers.** Windows: **msix** (‹dart run msix:create›), or Inno Setup for a classic ‹setup.exe›. macOS: a ‹.dmg› or ‹.pkg›, signed and checked by Apple (**notarised**). Linux: Snap, Flatpak or AppImage.
- **auto_updater** or the stores deliver new versions.
- Compared with Electron and Tauri (lesson [[#desktopapps|24.5]]): Flutter brings no browser along and draws everything itself. With those two, you reuse web pages.` },
    { heading: 'Common mistakes', html: fm`
- **The phone design, only bigger.** Buttons across the full width, one column, everything two clicks away.
- **Swipe and long press as the only way.** A mouse does not swipe.
- **Icons without a tooltip.**
- **Only the ‹.exe› in the zip file.**
- **An unsigned program.** Windows and macOS warn the user, or refuse to start it. A certificate costs money: plan for it.
- **Ctrl on a Mac.** Users there press Cmd.
- **Plugins for phones only.** Check the platform labels again (lesson [[#fl-native|25.16]]).` },
    { heading: 'Best practices', html: fm`
- Everything can be done with the keyboard, and the Tab key follows a sensible order.
- Remember the size and position of the window.
- Set a smallest size for the window, and test it at that size.
- Dense is good here: ‹visualDensity: .compact› makes lists and buttons smaller. People sit close to the screen, with a precise mouse.
- Share view models and repositories with the phone app, and write separate views where the way of working is different.` }
  ],
  phones: [{
    id: 'fl-desktop-orders', title: 'Lab: from phone app to desktop app', device: 'desktop', sizes: true,
    brief: 'Arrow keys, Delete, a right click, a menu bar, and details that appear when there is room for them.',
    code: fl`
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  if (kIsWeb) BrowserContextMenu.disableContextMenu();        // our own menu for the right click
  runApp(MaterialApp(
    theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB)), visualDensity: .compact),
    home: const OrdersPage(),
  ));
}

class OrdersPage extends StatefulWidget {
  const OrdersPage({super.key});
  @override
  State<OrdersPage> createState() => _OrdersPageState();
}

class _OrdersPageState extends State<OrdersPage> {
  final orders = [for (var i = 1; i <= 12; i++) 'Order $i'];
  int next = 13;
  int chosen = 0;
  final menu = MenuController();

  void move(int by) => setState(() => chosen = (chosen + by).clamp(0, orders.length - 1));
  void add() => setState(() { orders.insert(0, 'Order \${next++}'); chosen = 0; });
  void remove() {
    if (orders.isEmpty) return;
    setState(() { orders.removeAt(chosen); chosen = chosen.clamp(0, orders.isEmpty ? 0 : orders.length - 1); });
  }

  @override
  Widget build(BuildContext context) {
    return CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.arrowDown): () => move(1),
        const SingleActivator(LogicalKeyboardKey.arrowUp): () => move(-1),
        const SingleActivator(LogicalKeyboardKey.delete): remove,
        const SingleActivator(LogicalKeyboardKey.keyN, control: true): add,
      },
      child: Focus(
        autofocus: true,
        child: Scaffold(
          body: Column(
            children: [
              Row(
                children: [
                  Expanded(
                    child: MenuBar(
                      children: [
                        SubmenuButton(
                          menuChildren: [
                            MenuItemButton(onPressed: add, shortcut: const SingleActivator(LogicalKeyboardKey.keyN, control: true), child: const Text('New order')),
                            MenuItemButton(onPressed: remove, shortcut: const SingleActivator(LogicalKeyboardKey.delete), child: const Text('Delete')),
                          ],
                          child: const Text('Orders'),
                        ),
                        const SubmenuButton(menuChildren: [MenuItemButton(child: Text('About this app'))], child: Text('Help')),
                      ],
                    ),
                  ),
                  IconButton(tooltip: 'New order (Ctrl+N)', icon: const Icon(Icons.add), onPressed: add),
                ],
              ),
              Expanded(
                child: LayoutBuilder(
                  builder: (context, box) => Row(
                    children: [
                      Expanded(child: list()),
                      if (box.maxWidth > 700) SizedBox(width: 420, child: details()),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget list() => MenuAnchor(
        controller: menu,
        menuChildren: [
          MenuItemButton(leadingIcon: const Icon(Icons.print), onPressed: () => print('Printing \${orders[chosen]}'), child: const Text('Print')),
          MenuItemButton(leadingIcon: const Icon(Icons.delete), onPressed: remove, child: const Text('Delete')),
        ],
        child: ListView.builder(
          itemCount: orders.length,
          itemBuilder: (context, i) => Builder(
            builder: (context) => GestureDetector(
              onSecondaryTapUp: (d) {
                setState(() => chosen = i);
                final area = this.context.findRenderObject()! as RenderBox;
                menu.open(position: area.globalToLocal(d.globalPosition) - const Offset(0, 48));
              },
              child: ListTile(
                selected: i == chosen,
                selectedTileColor: const Color(0xFFE9CDA9),
                leading: const Icon(Icons.receipt_long),
                title: Text(orders[i]),
                onTap: () => setState(() => chosen = i),
              ),
            ),
          ),
        ),
      );

  Widget details() => Container(
        margin: const EdgeInsets.all(16),
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(color: const Color(0xFFFBF4E6), borderRadius: BorderRadius.circular(12)),
        child: orders.isEmpty
            ? const Text('No orders')
            : Column(
                crossAxisAlignment: .start,
                spacing: 12,
                children: [
                  Text(orders[chosen], style: Theme.of(context).textTheme.headlineMedium),
                  const Text('2 rye breads, 1 cheesecake'),
                  const Text('Ready at 16:30'),
                  FilledButton.icon(onPressed: () => print('Printing \${orders[chosen]}'), icon: const Icon(Icons.print), label: const Text('Print')),
                ],
              ),
      );
}
`,
    tryit: ['Add a shortcut for the key P that prints the chosen order.', 'Remove <code>visualDensity: .compact</code> and compare the list.']
  }],
  recap: [
    'flutter create --platforms adds the desktop. You build on the system you build for.',
    'More room means more at once: navigation at the side, list and details together.',
    'Shortcuts need focus. Every action works with the keyboard and with the mouse.',
    'Hover, tooltips, right click and menus are what people expect here.',
    'Ship the whole folder in a signed installer.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-desktop-x1', title: 'Keys for the counter', device: 'desktop', sizes: true,
      instructions: fm`
The counter wants to work without a mouse. Add shortcuts to this till:

- ‹F2› adds a bread (2.50), ‹F3› adds a cake (18.00),
- ‹Escape› empties the till,
- the keys work as soon as the page is open,
- each button gets a tooltip that names its key: ‹F2›, ‹F3› and ‹Escape›.`,
      starter: fl`
import 'package:flutter/services.dart';
${flApp('TillPage()', 'green')}

class TillPage extends StatefulWidget {
  const TillPage({super.key});
  @override
  State<TillPage> createState() => _TillPageState();
}

class _TillPageState extends State<TillPage> {
  double total = 0;

  void add(double price) => setState(() => total += price);
  void clear() => setState(() => total = 0);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: .min,
          spacing: 16,
          children: [
            Text('€\${total.toStringAsFixed(2)}', style: const TextStyle(fontSize: 60)),
            Row(
              mainAxisSize: .min,
              spacing: 12,
              children: [
                FilledButton(onPressed: () => add(2.5), child: const Text('Bread')),
                FilledButton(onPressed: () => add(18), child: const Text('Cake')),
                OutlinedButton(onPressed: clear, child: const Text('Clear')),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
`,
      solution: fl`
import 'package:flutter/services.dart';
${flApp('TillPage()', 'green')}

class TillPage extends StatefulWidget {
  const TillPage({super.key});
  @override
  State<TillPage> createState() => _TillPageState();
}

class _TillPageState extends State<TillPage> {
  double total = 0;

  void add(double price) => setState(() => total += price);
  void clear() => setState(() => total = 0);

  @override
  Widget build(BuildContext context) {
    return CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.f2): () => add(2.5),
        const SingleActivator(LogicalKeyboardKey.f3): () => add(18),
        const SingleActivator(LogicalKeyboardKey.escape): clear,
      },
      child: Focus(
        autofocus: true,
        child: Scaffold(
          body: Center(
            child: Column(
              mainAxisSize: .min,
              spacing: 16,
              children: [
                Text('€\${total.toStringAsFixed(2)}', style: const TextStyle(fontSize: 60)),
                Row(
                  mainAxisSize: .min,
                  spacing: 12,
                  children: [
                    Tooltip(message: 'F2', child: FilledButton(onPressed: () => add(2.5), child: const Text('Bread'))),
                    Tooltip(message: 'F3', child: FilledButton(onPressed: () => add(18), child: const Text('Cake'))),
                    Tooltip(message: 'Escape', child: OutlinedButton(onPressed: clear, child: const Text('Clear'))),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
`,
      tests: fl`
import 'package:flutter/services.dart';
// presses a key the way the engine does: from the widget with the focus upwards
Future<void> press(WidgetTester t, LogicalKeyboardKey k) async {
  final p = PhysicalKeyboardKey.f1;
  HardwareKeyboard.instance.handleKeyEvent(KeyDownEvent(physicalKey: p, logicalKey: k, timeStamp: Duration.zero));
  final e = KeyDownEvent(physicalKey: p, logicalKey: k, timeStamp: Duration.zero);
  for (FocusNode? n = FocusManager.instance.primaryFocus; n != null; n = n.parent) { if (n.onKeyEvent?.call(n, e) == KeyEventResult.handled) break; }
  HardwareKeyboard.instance.handleKeyEvent(KeyUpEvent(physicalKey: p, logicalKey: k, timeStamp: Duration.zero));
  await t.pump(const Duration(milliseconds: 40));
}
check('F2 and F3 work as soon as the page is open', (t) async {
  await press(t, LogicalKeyboardKey.f2); expect(find.text('€2.50'), findsOneWidget);
  await press(t, LogicalKeyboardKey.f3); expect(find.text('€20.50'), findsOneWidget);
});
check('Escape empties the till', (t) async { await press(t, LogicalKeyboardKey.escape); expect(find.text('€0.00'), findsOneWidget); });
check('the buttons still work', (t) async { await t.tap(find.text('Bread')); await t.pump(); expect(find.text('€2.50'), findsOneWidget); });
check('the tooltips name the keys', (t) async { for (final k in ['F2', 'F3', 'Escape']) { expect(find.byTooltip(k), findsOneWidget); } });
`,
      hint: 'CallbackShortcuts(bindings: {const SingleActivator(LogicalKeyboardKey.f2): () => add(2.5), …}, child: Focus(autofocus: true, child: …)). Tooltip(message: \'F2\', child: …).' },
    { kind: 'scenario', type: 'sort', id: 'fl-desktop-x2', title: 'Translate the gesture',
      instructions: '<p>What takes the place of each phone habit on the desktop?</p>',
      buckets: ['Right-click menu', 'Keyboard shortcut', 'Always visible', 'Tooltip'],
      items: [
        { text: 'A long press on an item opens its options', bucket: 'Right-click menu', why: 'The place where people look for "what can I do with this".' },
        { text: 'Pages hidden behind three lines', bucket: 'Always visible', why: 'There is room for a NavigationRail.' },
        { text: 'A swipe deletes a row', bucket: 'Keyboard shortcut', why: 'Delete, and also in the right-click menu.' },
        { text: 'A short tour that explains the icons', bucket: 'Tooltip', why: 'Hovering explains an icon exactly when it is needed.' },
        { text: 'The details of an order on their own page', bucket: 'Always visible', why: 'Next to the list.' },
        { text: 'The round plus button for something you do 200 times a day', bucket: 'Keyboard shortcut', why: 'Ctrl+N saves the way with the mouse.' }
      ], hint: 'Often used: a key. Seldom used: a menu. Navigation: visible.' },
    { kind: 'scenario', type: 'choice', id: 'fl-desktop-x3', title: 'It does not start at the customer\'s',
      instructions: '<p>You send <code>bakery.exe</code> to the counter. There, Windows reports that <code>flutter_windows.dll</code> is missing. What went wrong?</p>',
      options: [
        { text: 'Only the .exe was copied. The whole Release folder belongs in the installer', why: 'The engine is in the DLL, and your code and pictures are in the data folder.' },
        { text: 'The counter needs the Flutter SDK', why: 'Users never need the SDK.' },
        { text: 'It was built in release mode', why: 'That was right. A debug build must not be shipped at all.' },
        { text: 'The computer is too old for Flutter', why: 'Then the message would be a different one.' }
      ], answer: 0, hint: 'Look at what is in the Release folder.' }
  ],
  quiz: [
    { q: 'Where can you build the Windows version?', options: ['On Windows', 'On any computer', 'Only in the Microsoft Store'], answer: 0, explain: 'Your own computer or a build service with Windows.' },
    { q: 'A shortcut only works after a click into the page. What is missing?', options: ['Focus with autofocus below the shortcuts', 'A Scaffold', 'A MenuBar'], answer: 0, explain: 'Keys go to the widget with the focus, and from there upwards.' },
    { q: 'The finished Mac app cannot reach the server, but in development it could. First check:', options: ['The network entitlement', 'The font', 'The window size'], answer: 0, explain: 'The sandbox of macOS needs com.apple.security.network.client.' },
    { q: 'What do phone and desktop app share best?', options: ['View models, repositories and services', 'All pages without a change', 'Only the icon'], answer: 0, explain: 'The rules are the same. The way of working is not.' },
    { q: 'PlatformMenuBar is for:', options: ['The menu at the top of the screen on a Mac', 'The start menu of Windows', 'The bar at the bottom of a phone'], answer: 0, explain: 'On Windows and Linux, MenuBar draws one inside the window.' }
  ],
  project: { kind: 'flutter', id: 'fl-desktop-project', title: 'The recipe book for the bakery', device: 'desktop', sizes: true,
    instructions: fm`
Turn the recipe list into a real desktop page:

- **Wide** (700 and more): a ‹NavigationRail› with the destinations ‹Breads› and ‹Cakes›, the list of recipes, and the details of the chosen recipe next to it. **Narrow**: no rail and no details, only the list with a ‹NavigationBar› below it.
- The arrow keys down and up choose the next and the previous recipe, and stop at the ends. They work as soon as the page is open.
- A right click on a recipe (‹onSecondaryTapUp› or ‹onSecondaryTap›) marks it as a favourite: its row shows ‹Icons.star›.
- The details show ‹Recipe: › and the name, for example ‹Recipe: Rye›.`,
    starter: fl`
import 'package:flutter/services.dart';
${flApp('BookPage()', 'brown')}

const book = {
  'Breads': ['Rye', 'Spelt', 'Corn'],
  'Cakes': ['Cheesecake', 'Carrot cake'],
};

class BookPage extends StatefulWidget {
  const BookPage({super.key});
  @override
  State<BookPage> createState() => _BookPageState();
}

class _BookPageState extends State<BookPage> {
  @override
  Widget build(BuildContext context) => Scaffold(
        body: ListView(children: [for (final r in book['Breads']!) ListTile(title: Text(r))]),
      );
}
`,
    solution: fl`
import 'package:flutter/services.dart';
${flApp('BookPage()', 'brown')}

const book = {
  'Breads': ['Rye', 'Spelt', 'Corn'],
  'Cakes': ['Cheesecake', 'Carrot cake'],
};

class BookPage extends StatefulWidget {
  const BookPage({super.key});
  @override
  State<BookPage> createState() => _BookPageState();
}

class _BookPageState extends State<BookPage> {
  static const icons = [Icons.bakery_dining, Icons.cake];
  int section = 0;
  int chosen = 0;
  final favourites = <String>{};

  List<String> get recipes => book.values.elementAt(section);
  void open(int s) => setState(() { section = s; chosen = 0; });
  void move(int by) => setState(() => chosen = (chosen + by).clamp(0, recipes.length - 1));

  @override
  Widget build(BuildContext context) {
    return CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.arrowDown): () => move(1),
        const SingleActivator(LogicalKeyboardKey.arrowUp): () => move(-1),
      },
      child: Focus(
        autofocus: true,
        child: LayoutBuilder(
          builder: (context, box) {
            final wide = box.maxWidth >= 700;
            return Scaffold(
              body: Row(
                children: [
                  if (wide)
                    NavigationRail(
                      selectedIndex: section,
                      onDestinationSelected: open,
                      labelType: .all,
                      destinations: [
                        for (final (i, s) in book.keys.indexed) NavigationRailDestination(icon: Icon(icons[i]), label: Text(s)),
                      ],
                    ),
                  Expanded(child: list()),
                  if (wide)
                    Expanded(
                      flex: 2,
                      child: Center(child: Text('Recipe: \${recipes[chosen]}', style: Theme.of(context).textTheme.headlineMedium)),
                    ),
                ],
              ),
              bottomNavigationBar: wide
                  ? null
                  : NavigationBar(
                      selectedIndex: section,
                      onDestinationSelected: open,
                      destinations: [
                        for (final (i, s) in book.keys.indexed) NavigationDestination(icon: Icon(icons[i]), label: s),
                      ],
                    ),
            );
          },
        ),
      ),
    );
  }

  Widget list() => ListView(
        children: [
          for (final (i, r) in recipes.indexed)
            GestureDetector(
              onSecondaryTapUp: (_) => setState(() => favourites.contains(r) ? favourites.remove(r) : favourites.add(r)),
              child: ListTile(
                title: Text(r),
                selected: i == chosen,
                trailing: favourites.contains(r) ? const Icon(Icons.star) : null,
                onTap: () => setState(() => chosen = i),
              ),
            ),
        ],
      );
}
`,
    tests: fl`
import 'package:flutter/services.dart';
import 'package:flutter/gestures.dart';
Future<void> press(WidgetTester t, LogicalKeyboardKey k) async {
  final p = PhysicalKeyboardKey.f1, e = KeyDownEvent(physicalKey: PhysicalKeyboardKey.f1, logicalKey: k, timeStamp: Duration.zero);
  HardwareKeyboard.instance.handleKeyEvent(e);
  for (FocusNode? n = FocusManager.instance.primaryFocus; n != null; n = n.parent) { if (n.onKeyEvent?.call(n, e) == KeyEventResult.handled) break; }
  HardwareKeyboard.instance.handleKeyEvent(KeyUpEvent(physicalKey: p, logicalKey: k, timeStamp: Duration.zero));
  await t.pump(const Duration(milliseconds: 40));
}
Future<void> at(WidgetTester t, double w) async { await t.pumpWidget(MaterialApp(home: OverflowBox(alignment: Alignment.topLeft, minWidth: 0, maxWidth: w, child: SizedBox(width: w, child: const BookPage())))); await t.pump(const Duration(milliseconds: 100)); }
check('wide: rail, list and details', (t) async {
  await at(t, 1100);
  expect(find.byType(NavigationRail), findsOneWidget); expect(find.byType(NavigationBar), findsNothing); expect(find.text('Recipe: Rye'), findsOneWidget);
});
check('the arrow keys choose, and stop at the ends', (t) async {
  await press(t, LogicalKeyboardKey.arrowDown); expect(find.text('Recipe: Spelt'), findsOneWidget);
  for (var i = 0; i < 5; i++) { await press(t, LogicalKeyboardKey.arrowDown); }
  expect(find.text('Recipe: Corn'), findsOneWidget);
  for (var i = 0; i < 9; i++) { await press(t, LogicalKeyboardKey.arrowUp); }
  expect(find.text('Recipe: Rye'), findsOneWidget);
});
check('a right click marks a favourite', (t) async {
  expect(find.byIcon(Icons.star), findsNothing);
  await t.tap(find.text('Corn'), buttons: kSecondaryMouseButton); await t.pump(const Duration(milliseconds: 100));
  expect(find.descendant(of: find.widgetWithText(ListTile, 'Corn'), matching: find.byIcon(Icons.star)), findsOneWidget);
});
check('Cakes shows the cakes', (t) async {
  await t.tap(find.descendant(of: find.byType(NavigationRail), matching: find.text('Cakes'))); await t.pumpAndSettle();
  expect(find.text('Recipe: Cheesecake'), findsOneWidget); expect(find.widgetWithText(ListTile, 'Carrot cake'), findsOneWidget);
});
check('narrow: a bar below, no rail and no details', (t) async {
  await at(t, 500);
  expect(find.byType(NavigationBar), findsOneWidget); expect(find.byType(NavigationRail), findsNothing); expect(find.textContaining('Recipe:'), findsNothing);
});
check('no layout errors', (t) async { expect(firstError, isNull); });
`,
    hint: 'State: section, chosen, favourites. CallbackShortcuts, then Focus(autofocus: true), then LayoutBuilder, then Scaffold with a Row.' }
});

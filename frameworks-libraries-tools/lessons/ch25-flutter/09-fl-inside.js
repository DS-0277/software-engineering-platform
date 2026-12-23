window.LESSONS.push({
  id: 'fl-inside',
  title: 'How Flutter works inside',
  summary: 'The three trees behind every screen (widgets, elements, render objects), what a BuildContext really is, how Flutter decides what to keep, when you need keys and which kind, and how InheritedWidget passes a value down to exactly the widgets that need it.',
  sections: [
    { heading: 'The problem', html: fm`
Up to now you could treat Flutter as magic: call ‹setState›, and the screen changes. Then something happens that the simple picture cannot explain. You remove the first item of a list, and the tick mark of the second one disappears. ‹Theme.of(context)› works here, but not one line higher. A widget is rebuilt although nothing in it changed.

This lesson opens the box. It is the most abstract one of the chapter, and the one that solves the most mysteries.` },
    { heading: 'How it works', html: fm`
Behind each screen there are **three trees**:

<table><tr><th>Tree</th><th>What it is</th><th>How long it lives</th></tr><tr><td>**Widgets**</td><td>Your description. Small, cheap, never changes</td><td>Until the next ‹build›</td></tr><tr><td>**Elements**</td><td>The managers. Each one holds a place in the tree, the current widget and (for stateful widgets) the State</td><td>As long as something of the same kind is at that place</td></tr><tr><td>**Render objects**</td><td>The workers. They measure, place and paint</td><td>As long as their element</td></tr></table>

**What happens at a rebuild.** ‹build› returns new widgets. For each place, the element compares the new widget with the old one:

- the **same object** (a ‹const›, for example): nothing to do, skip everything below it,
- the **same type and the same key**: keep the element, the State and the render object, and only pass on the new settings,
- **something else**: throw the old element away, with its State, and make a new one.

**‹BuildContext› is the element.** That is the whole secret. The ‹context› you get in ‹build› is the place of this widget in the tree. That is why ‹Theme.of(context)› can walk up from it, and why it matters which context you use.

**Keys.** Flutter compares children in a list **by position**. If you remove the first row, the second row moves to position 0 and gets the State of the removed one. A key says "this is the same thing, wherever it is":

- ‹ValueKey(product.id)›: the normal choice for items in a list.
- ‹ObjectKey(product)›: when the object itself is the identity.
- ‹UniqueKey()›: never equal to another one. Forces a fresh State.
- ‹GlobalKey›: unique in the whole app. Lets you reach a State from outside, as with ‹Form›. Use it rarely.

You need keys when **stateful children of the same type** can move, disappear or be inserted. In all other cases, you do not.` },
    { heading: 'Under the hood', html: fm`
**One picture** takes about 16 milliseconds at 60 pictures per second. In that time, Flutter goes through fixed steps:

1. **Animate**: tickers move their values forward.
2. **Build**: all dirty elements call ‹build›.
3. **Layout**: render objects with new limits measure themselves (constraints down, sizes up).
4. **Paint**: render objects write down drawing commands in layers.
5. **Raster**: another thread turns the layers into pixels on the graphics chip.

Each step skips everything that did not change. A new colour needs paint, but no layout.

**InheritedWidget** answers the question of how a value gets from the top to the bottom without passing through every constructor in between. It is a widget that holds a value and wraps a part of the tree. Any widget below can find it:

~~~
class Shop extends InheritedWidget {
  const Shop({super.key, required this.open, required super.child});
  final bool open;

  static Shop of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<Shop>()!;

  @override
  bool updateShouldNotify(Shop old) => open != old.open;
}
~~~

‹dependOnInheritedWidgetOfExactType› does two things. It finds the nearest ‹Shop› above, at once and without walking. And it **subscribes** this element to it. When ‹open› changes, only the subscribed elements are rebuilt. ‹Theme.of›, ‹MediaQuery.sizeOf›, ‹Navigator.of› and the packages provider and go_router are all built on this idea.` },
    { heading: 'Worked example', html: fm`
A list of coloured tiles. Each tile has its own State: a number of taps. Tap a few of them, then remove the first tile, once without and once with keys. Without keys the names move, but the numbers stay behind.` },
    { heading: 'In real tools', html: fm`
- The **widget inspector** shows the widget tree. Switch on "Show implementation widgets" and you will see how much is inside one ‹FilledButton›.
- ‹debugDumpRenderTree()› prints the render objects with all their constraints and sizes. Good for a stubborn layout.
- "Track widget rebuilds" in DevTools shows how often each widget was built.
- You will rarely write an ‹InheritedWidget› yourself, because the package **provider** does it better (next lesson). But now you know what it does.` },
    { heading: 'Common mistakes', html: fm`
- **No keys** on stateful rows that can be removed or sorted. The state ends up at the wrong row.
- **‹UniqueKey()› inside ‹build›.** Every rebuild gets a new key, so the State is lost each time and text fields lose their focus.
- **Keys everywhere, just to be safe.** They do nothing for stateless widgets, and hide the places where they matter.
- **The context of the wrong place.** ‹Scaffold.of(context)› with the context of the widget that *creates* the Scaffold finds nothing. Put the button into its own widget, or use a ‹Builder›.
- **A different structure for each state**: ‹loading ? Column(...) : Center(child: Column(...))›. The elements below are thrown away at each change, along with their State.` },
    { heading: 'Best practices', html: fm`
- When state behaves strangely, ask: "which element holds it, and is it still the same one?"
- Give a list item a ‹ValueKey› with its id as soon as items can move.
- Split big widgets where the changes are. A small widget that depends on ‹Theme› is cheaper than a big one.
- Keep the structure of the tree stable, and change settings instead of wrapping and unwrapping.` }
  ],
  phones: [{
    id: 'fl-inside-keys', title: 'The state that stayed behind',
    brief: 'Tap the tiles to count. Remove the first one. Then switch on <b>Keys</b> and try it again.',
    code: fl`
${flApp('KeysPage()', 'teal')}

class KeysPage extends StatefulWidget {
  const KeysPage({super.key});
  @override
  State<KeysPage> createState() => _KeysPageState();
}

class _KeysPageState extends State<KeysPage> {
  List<String> names = ['Rye', 'Spelt', 'Wheat', 'Corn'];
  bool withKeys = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        children: [
          SwitchListTile(title: const Text('Keys'), value: withKeys, onChanged: (v) => setState(() => withKeys = v)),
          for (final name in names)
            Tile(key: withKeys ? ValueKey(name) : null, name: name),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: names.isEmpty ? null : () => setState(() => names = names.sublist(1)),
            child: const Text('Remove the first one'),
          ),
          TextButton(onPressed: () => setState(() => names = ['Rye', 'Spelt', 'Wheat', 'Corn']), child: const Text('Start again')),
        ],
      ),
    );
  }
}

class Tile extends StatefulWidget {
  const Tile({super.key, required this.name});
  final String name;
  @override
  State<Tile> createState() => _TileState();
}

class _TileState extends State<Tile> {
  int taps = 0;       // lives in the State, not in the widget

  @override
  Widget build(BuildContext context) => Card(
        color: const Color(0xFFD9E3C3),
        child: ListTile(title: Text(widget.name), trailing: Text('$taps taps'), onTap: () => setState(() => taps++)),
      );
}
`,
    tryit: ['Without keys: tap Rye three times and remove it. Who has the three taps now?', 'Replace <code>ValueKey(name)</code> by <code>UniqueKey()</code>. What happens to the taps whenever anything is rebuilt?']
  }],
  recap: [
    'Widgets describe, elements manage, render objects measure and paint.',
    'Same type and same key at the same place: the element and its State are kept.',
    'BuildContext is the element, so it is a place in the tree.',
    'Keys tell Flutter which list item is which when items move.',
    'An InheritedWidget gives a value to everything below, and rebuilds only those who asked for it.'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-inside-x1', title: 'Repair the shopping list',
      instructions: fm`
Tick ‹Milk› and press ‹Sort›. The tick stays at the first position, although the first item is now ‹Eggs›. Repair it with one small change, without moving the state.`,
      starter: fl`
${flApp('ListPage()', 'indigo')}

class ListPage extends StatefulWidget {
  const ListPage({super.key});
  @override
  State<ListPage> createState() => _ListPageState();
}

class _ListPageState extends State<ListPage> {
  final items = ['Milk', 'Flour', 'Eggs'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        children: [
          for (final item in items) TickRow(name: item),
          FilledButton(onPressed: () => setState(() => items.sort()), child: const Text('Sort')),
        ],
      ),
    );
  }
}

class TickRow extends StatefulWidget {
  const TickRow({super.key, required this.name});
  final String name;
  @override
  State<TickRow> createState() => _TickRowState();
}

class _TickRowState extends State<TickRow> {
  bool done = false;

  @override
  Widget build(BuildContext context) =>
      CheckboxListTile(title: Text(widget.name), value: done, onChanged: (v) => setState(() => done = v!));
}
`,
      solution: fl`
${flApp('ListPage()', 'indigo')}

class ListPage extends StatefulWidget {
  const ListPage({super.key});
  @override
  State<ListPage> createState() => _ListPageState();
}

class _ListPageState extends State<ListPage> {
  final items = ['Milk', 'Flour', 'Eggs'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        children: [
          for (final item in items) TickRow(key: ValueKey(item), name: item),
          FilledButton(onPressed: () => setState(() => items.sort()), child: const Text('Sort')),
        ],
      ),
    );
  }
}

class TickRow extends StatefulWidget {
  const TickRow({super.key, required this.name});
  final String name;
  @override
  State<TickRow> createState() => _TickRowState();
}

class _TickRowState extends State<TickRow> {
  bool done = false;

  @override
  Widget build(BuildContext context) =>
      CheckboxListTile(title: Text(widget.name), value: done, onChanged: (v) => setState(() => done = v!));
}
`,
      tests: fl`
bool ticked(WidgetTester t, String s) => t.widget<CheckboxListTile>(find.widgetWithText(CheckboxListTile, s)).value!;
check('the tick moves along with Milk', (t) async {
  await t.tap(find.text('Milk')); await t.pumpAndSettle();
  await t.tap(find.text('Sort')); await t.pumpAndSettle();
  expect(t.getTopLeft(find.text('Eggs')).dy, lessThan(t.getTopLeft(find.text('Milk')).dy));
  expect(ticked(t, 'Milk'), isTrue, reason: 'Milk lost its tick.');
  expect(ticked(t, 'Eggs'), isFalse, reason: 'Eggs got the tick of Milk.');
});
check('the ticks survive another rebuild', (t) async {
  await t.tap(find.text('Sort')); await t.pumpAndSettle();
  expect(ticked(t, 'Milk'), isTrue, reason: 'Did you use UniqueKey()? It makes a new State at every rebuild.');
});
`,
      hint: 'Which argument have you always passed on with super.key, but never used?' },
    { kind: 'flutter', id: 'fl-inside-x2', title: 'Write an InheritedWidget',
      instructions: fm`
‹PriceLabel› is deep in the tree and needs the currency. Pass it down with an ‹InheritedWidget›, without adding a parameter to ‹Page› or ‹Card3›.

- Write ‹Currency extends InheritedWidget› with a ‹String symbol›, a static method ‹of(context)› that returns the ‹String›, and ‹updateShouldNotify›.
- ‹App› wraps ‹Page› in a ‹Currency› with its current symbol.
- ‹PriceLabel› shows for example ‹€5›, and ‹\$5› after a tap on ‹Switch›.`,
      starter: fl`
${flApp('App()', 'orange')}

class App extends StatefulWidget {
  const App({super.key});
  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  String symbol = '€';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => setState(() => symbol = symbol == '€' ? r'$' : '€'),
        label: const Text('Switch'),
      ),
      body: const Page(),
    );
  }
}

class Page extends StatelessWidget {
  const Page({super.key});
  @override
  Widget build(BuildContext context) => const Center(child: Card3());
}

class Card3 extends StatelessWidget {
  const Card3({super.key});
  @override
  Widget build(BuildContext context) => const Card(child: Padding(padding: EdgeInsets.all(30), child: PriceLabel(5)));
}

class PriceLabel extends StatelessWidget {
  const PriceLabel(this.amount, {super.key});
  final int amount;
  @override
  Widget build(BuildContext context) => Text('?$amount', style: const TextStyle(fontSize: 40));
}
`,
      solution: fl`
${flApp('App()', 'orange')}

class App extends StatefulWidget {
  const App({super.key});
  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  String symbol = '€';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => setState(() => symbol = symbol == '€' ? r'$' : '€'),
        label: const Text('Switch'),
      ),
      body: Currency(symbol: symbol, child: const Page()),
    );
  }
}

class Currency extends InheritedWidget {
  const Currency({super.key, required this.symbol, required super.child});

  final String symbol;

  static String of(BuildContext context) => context.dependOnInheritedWidgetOfExactType<Currency>()!.symbol;

  @override
  bool updateShouldNotify(Currency old) => symbol != old.symbol;
}

class Page extends StatelessWidget {
  const Page({super.key});
  @override
  Widget build(BuildContext context) => const Center(child: Card3());
}

class Card3 extends StatelessWidget {
  const Card3({super.key});
  @override
  Widget build(BuildContext context) => const Card(child: Padding(padding: EdgeInsets.all(30), child: PriceLabel(5)));
}

class PriceLabel extends StatelessWidget {
  const PriceLabel(this.amount, {super.key});
  final int amount;
  @override
  Widget build(BuildContext context) => Text('\${Currency.of(context)}$amount', style: const TextStyle(fontSize: 40));
}
`,
      tests: fl`
check('it starts with €5', (t) async { expect(find.text('€5'), findsOneWidget); });
check('Switch changes it, although Page is const', (t) async {
  await t.tap(find.text('Switch')); await t.pumpAndSettle();
  expect(find.text(r'$5'), findsOneWidget);
});
check('and back again', (t) async {
  await t.tap(find.text('Switch')); await t.pumpAndSettle();
  expect(find.text('€5'), findsOneWidget);
});
check('the value comes from an InheritedWidget', (t) async {
  expect(find.byWidgetPredicate((w) => w is InheritedWidget && w.runtimeType.toString() == 'Currency'), findsOneWidget);
  expect(source.contains('const Page()'), isTrue, reason: 'Page should stay const and without parameters.');
});
`,
      hint: 'Copy the shape of Shop from the lesson. Its method of returns the whole widget; yours returns .symbol.' }
  ],
  quiz: [
    { q: 'Which tree holds the State objects?', options: ['The element tree', 'The widget tree', 'The render tree'], answer: 0, explain: 'Widgets are replaced all the time. Elements stay and hold the State.' },
    { q: 'What is a BuildContext?', options: ['The element of this widget, its place in the tree', 'A copy of the theme', 'The size of the screen'], answer: 0, explain: 'So of(context) can look upwards from there.' },
    { q: 'When does Flutter keep an element?', options: ['When the new widget at that place has the same type and key', 'When the widget has the same text', 'Always'], answer: 0, explain: 'Otherwise the element and its State are thrown away.' },
    { q: 'Stateful rows can be sorted. What do you add?', options: ['ValueKey with the id of the item', 'UniqueKey() in build', 'A GlobalKey for the list'], answer: 0, explain: 'Then the State moves with the item.' },
    { q: 'The value of an InheritedWidget changes. Who is rebuilt?', options: ['Only the widgets that asked for it through their context', 'Everything below it', 'Nobody, until setState'], answer: 0, explain: 'dependOn… subscribes the element.' }
  ],
  project: { kind: 'decision', id: 'fl-inside-project', title: 'Explain three mysteries',
    instructions: '<p>A colleague comes to you with three bugs. Explain each one with the words widget, element, State, key or context, and give the repair.</p><ol><li>A form shows an address field when "Deliver" is chosen and hides it for "Collect". The field stands above the "Name" field. After each switch, the text of one field shows up in the other one.</li><li>A text field loses its focus after every letter. Its key is <code>UniqueKey()</code>.</li><li><code>Theme.of(context)</code> returns the standard purple theme in the same <code>build</code> method that creates the <code>MaterialApp</code>.</li></ol>',
    prompts: [{ label: '1. Texts in the wrong field', rows: 4 }, { label: '2. Focus lost', rows: 3 }, { label: '3. The wrong theme', rows: 3 }],
    checklist: ['1 mentions that children are compared by position and type.', '2 mentions a new key, so a new element and State, at each build.', '3 mentions that the context is above the new Theme.', 'Each one has a repair.'],
    model: '<p>1. Both are text fields without keys. When the first one disappears, the second moves to its position, and the element there keeps its State. Give each field a <code>ValueKey</code>, and its own controller. 2. Each letter causes a rebuild, and each rebuild a new key. Nothing matches, so the element is replaced and the focus goes with it. Remove the key, or use a fixed one. 3. The context belongs to the widget above the MaterialApp, and <code>of</code> looks upwards. Move the part that needs the theme into its own widget below it.</p>',
    hint: 'Ask the same question three times: which element is at this place, before and after?' }
});

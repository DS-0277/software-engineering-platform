window.LESSONS.push({
  id: 'fl-state',
  title: 'State: screens that change',
  summary: 'StatefulWidget and its State object, what setState really does, the life of a State from initState to dispose, passing data down and events up, lifting state to a shared parent, and how to choose between StatelessWidget and StatefulWidget.',
  sections: [
    { heading: 'The problem', html: fm`
Your widgets are unchangeable descriptions. But a basket fills up, a switch flips and a timer counts down. Where does a value live that changes while the app runs? And how does Flutter find out that the screen is out of date?

If you just change a variable, nothing happens. The number in memory is 3, and the screen still says 0. That is the first bug of nearly every Flutter beginner.` },
    { heading: 'How it works', html: fm`
A **StatefulWidget** comes in two parts: the widget, which is replaced all the time like any other, and a **State** object, which stays:

~~~
class Counter extends StatefulWidget {
  const Counter({super.key});

  @override
  State<Counter> createState() => _CounterState();
}

class _CounterState extends State<Counter> {
  int count = 0;                              // lives as long as the widget is on screen

  @override
  Widget build(BuildContext context) {
    return FilledButton(
      onPressed: () => setState(() => count++),
      child: Text('$count'),
    );
  }
}
~~~

**‹setState›** runs your function and then tells Flutter: "my description is out of date". Flutter calls ‹build› again before the next picture, and the screen shows the new number.

**The life of a State:**

1. ‹initState› runs once, at the start. Start timers and listen to things here.
2. ‹build› runs often.
3. ‹didUpdateWidget› runs when the parent passes in new settings. The current ones are always in ‹widget›, for example ‹widget.price›.
4. ‹dispose› runs once, at the end. Stop everything you started.

**Data goes down, events go up.** A child gets its values through its constructor. When the user does something, the child calls a function that the parent gave it: ‹onChanged(5)›. The child does not reach into its parent.

**Lifting state.** Two widgets that need the same value? Move the value up to the closest widget above both. It passes the value down to both, and a callback to the one that changes it.` },
    { heading: 'Under the hood', html: fm`
When Flutter first meets your StatefulWidget, it creates an **element**, a long-lived object at that place in the tree. The element calls ‹createState› once and holds on to the result. When the parent builds again and there is a widget of the same type at the same place, the element keeps its State and only swaps the widget. That is why the count survives.

‹setState› is small. It runs your function, then marks the element as "dirty". At the next frame, Flutter goes through the dirty elements and calls their ‹build›. Calling ‹setState› three times in a row leads to one rebuild, not three.

It also explains the limits. ‹setState› rebuilds **this** widget and the ones below it, not its siblings and not its parent. And after ‹dispose› there is no element any more, so calling ‹setState› then is an error. After an ‹await›, check ‹if (!mounted) return;› first, because the user may have left the page in the meantime.` },
    { heading: 'Worked example', html: fm`
A small order page. The page holds the amounts, because three things need them: the two rows and the total. ‹AmountPicker› holds nothing. It shows the amount it is given and calls ‹onChanged›.

This is lifted state. Look for the two arrows: ‹amount:› goes down, ‹onChanged:› comes back up.` },
    { heading: 'In real tools', html: fm`
- Type ‹stful› in VS Code or Android Studio and press Tab: the editor writes both classes. There is also a quick fix "Convert to StatefulWidget".
- In DevTools you can watch and change the fields of a State, and count how often each widget is rebuilt.
- **flutter_hooks** is a popular package that puts state into the build method in the style of React hooks (‹useState›).
- ‹setState› is right for what belongs to one widget: an open menu, the current tab, an animation. For a basket that many pages share, you will want lessons [[#fl-provider|25.10]] and [[#fl-riverpod-bloc|25.11]].` },
    { heading: 'Common mistakes', html: fm`
- **Changing a variable without ‹setState›.** The value changes and the screen does not.
- **Keeping a copy of a setting**: ‹int price = widget.price;› in the State. When the parent sends a new price, the copy stays old. Use ‹widget.price› directly.
- **A variable inside ‹build›**: ‹int count = 0;› there starts at 0 again at every rebuild. It must be a field.
- **Forgetting ‹dispose›.** A timer keeps ticking after the page is gone. You get "setState() called after dispose()", and memory leaks.
- **‹async› inside ‹setState›.** Do the waiting first, then call ‹setState› with the result.
- **All state at the very top of the app.** Then each tap rebuilds everything. Keep a value as low as you can.` },
    { heading: 'Best practices', html: fm`
- Start with a StatelessWidget. Switch when something must change that only this widget knows about.
- Ask of each value: who needs it? One widget: keep it there. Several: lift it to the closest shared parent.
- What you can calculate, do not store. The total comes from the amounts. If you store it as well, the two will disagree one day.
- For everything you start in ‹initState›, write the line in ‹dispose› straight away.
- Keep the function you give to ‹setState› short: only the assignments.` }
  ],
  phones: [
    {
      id: 'fl-state-order', title: 'Data down, events up',
      brief: 'The page owns the amounts. The pickers only show them and report taps.',
      code: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.deepOrange, surface: const Color(0xFFF3EADB))),
      home: const OrderPage(),
    ));

class OrderPage extends StatefulWidget {
  const OrderPage({super.key});

  @override
  State<OrderPage> createState() => _OrderPageState();
}

class _OrderPageState extends State<OrderPage> {
  int buns = 1;
  int cakes = 0;

  double get total => buns * 2.40 + cakes * 24;      // calculated, not stored

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Order')),
      body: Column(
        children: [
          AmountPicker(label: 'Cinnamon buns', amount: buns, onChanged: (n) => setState(() => buns = n)),
          AmountPicker(label: 'Birthday cakes', amount: cakes, onChanged: (n) => setState(() => cakes = n)),
          const Divider(),
          Text('Total €\${total.toStringAsFixed(2)}', style: Theme.of(context).textTheme.headlineSmall),
        ],
      ),
    );
  }
}

class AmountPicker extends StatelessWidget {
  const AmountPicker({super.key, required this.label, required this.amount, required this.onChanged});

  final String label;
  final int amount;
  final ValueChanged<int> onChanged;       // a function that takes an int

  @override
  Widget build(BuildContext context) {
    return ListTile(
      title: Text(label),
      trailing: Row(
        mainAxisSize: .min,
        children: [
          IconButton(
            icon: const Icon(Icons.remove),
            onPressed: amount == 0 ? null : () => onChanged(amount - 1),      // null switches it off
          ),
          Text('$amount'),
          IconButton(icon: const Icon(Icons.add), onPressed: () => onChanged(amount + 1)),
        ],
      ),
    );
  }
}
`,
      tryit: ['Replace <code>setState(() => buns = n)</code> by <code>buns = n</code>. Tap a few times, then press Hot reload: the lost taps appear.', 'Add a third product. How many lines do you need?']
    },
    {
      id: 'fl-state-timer', title: 'initState and dispose', after: 'Under the hood',
      brief: 'An oven timer starts in <code>initState</code> and is stopped in <code>dispose</code>. The switch removes the timer from the screen. Watch the console.',
      code: fl`
import 'dart:async';
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.teal, surface: const Color(0xFFF3EADB))),
      home: const KitchenPage(),
    ));

class KitchenPage extends StatefulWidget {
  const KitchenPage({super.key});
  @override
  State<KitchenPage> createState() => _KitchenPageState();
}

class _KitchenPageState extends State<KitchenPage> {
  bool ovenOn = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: .min,
          children: [
            SizedBox(height: 90, child: ovenOn ? const OvenTimer() : const Text('The oven is off')),
            Switch(value: ovenOn, onChanged: (v) => setState(() => ovenOn = v)),
          ],
        ),
      ),
    );
  }
}

class OvenTimer extends StatefulWidget {
  const OvenTimer({super.key});
  @override
  State<OvenTimer> createState() => _OvenTimerState();
}

class _OvenTimerState extends State<OvenTimer> {
  late final Timer timer;
  int seconds = 0;

  @override
  void initState() {
    super.initState();
    print('initState: timer started');
    timer = Timer.periodic(const Duration(seconds: 1), (_) => setState(() => seconds++));
  }

  @override
  void dispose() {
    print('dispose: timer stopped after $seconds seconds');
    timer.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Text('$seconds s', style: const TextStyle(fontSize: 56));
}
`,
      tryit: ['Switch the oven off and on. The seconds start at 0 again: it is a new State object.', 'Remove <code>timer.cancel()</code>, run, and switch the oven off. The error in the console tells you what went wrong.']
    }
  ],
  recap: [
    'The widget is replaced all the time. The State object stays, and holds the values that change.',
    'setState changes a value and asks for a rebuild of this widget and what is below it.',
    'Start things in initState, stop them in dispose, and check mounted after an await.',
    'Data goes down through constructors, events come up through callbacks.',
    'State that two widgets share belongs in the closest parent of both.'
  ],
  exercises: [
    {
      kind: 'flutter', id: 'fl-state-x1', title: 'A favourite button',
      instructions: fm`
‹FavouriteButton› shows an empty heart that never fills. Give it state:

- It starts as ‹Icons.favorite_border›, with the text ‹Save› next to it.
- A tap changes it to ‹Icons.favorite› and the text ‹Saved›. Another tap changes it back.`,
      starter: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.pink, surface: const Color(0xFFF3EADB))),
      home: const Scaffold(body: Center(child: FavouriteButton())),
    ));

class FavouriteButton extends StatelessWidget {
  const FavouriteButton({super.key});

  @override
  Widget build(BuildContext context) {
    return TextButton.icon(
      onPressed: () {},
      icon: const Icon(Icons.favorite_border),
      label: const Text('Save'),
    );
  }
}
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.pink, surface: const Color(0xFFF3EADB))),
      home: const Scaffold(body: Center(child: FavouriteButton())),
    ));

class FavouriteButton extends StatefulWidget {
  const FavouriteButton({super.key});

  @override
  State<FavouriteButton> createState() => _FavouriteButtonState();
}

class _FavouriteButtonState extends State<FavouriteButton> {
  bool saved = false;

  @override
  Widget build(BuildContext context) {
    return TextButton.icon(
      onPressed: () => setState(() => saved = !saved),
      icon: Icon(saved ? Icons.favorite : Icons.favorite_border),
      label: Text(saved ? 'Saved' : 'Save'),
    );
  }
}
`,
      tests: fl`
check('it starts empty', (t) async {
  expect(find.byIcon(Icons.favorite_border), findsOneWidget);
  expect(find.text('Save'), findsOneWidget);
});
check('a tap fills the heart', (t) async {
  await t.tap(find.byIcon(Icons.favorite_border)); await t.pumpAndSettle();
  expect(find.byIcon(Icons.favorite), findsOneWidget);
  expect(find.text('Saved'), findsOneWidget);
});
check('a second tap empties it again', (t) async {
  await t.tap(find.text('Saved')); await t.pumpAndSettle();
  expect(find.byIcon(Icons.favorite_border), findsOneWidget);
  expect(find.text('Save'), findsOneWidget);
});
`,
      hint: 'You need two classes: FavouriteButton extends StatefulWidget, and _FavouriteButtonState extends State<FavouriteButton> with a field bool saved = false.'
    },
    {
      kind: 'flutter', id: 'fl-state-x2', title: 'Lift the state',
      instructions: fm`
Each ‹TableTile› counts its own guests, so the page cannot show how many there are in total. Lift the state:

- ‹TableTile› becomes a ‹StatelessWidget› that takes ‹name›, ‹guests› and a callback ‹onAdd›.
- The page keeps a list with the guests of both tables.
- The bar at the top shows ‹Guests: 0›, and counts along with both tables.`,
      starter: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB))),
      home: const CafePage(),
    ));

class CafePage extends StatefulWidget {
  const CafePage({super.key});
  @override
  State<CafePage> createState() => _CafePageState();
}

class _CafePageState extends State<CafePage> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Guests: ?')),
      body: const Column(children: [TableTile(name: 'Window'), TableTile(name: 'Terrace')]),
    );
  }
}

class TableTile extends StatefulWidget {
  const TableTile({super.key, required this.name});
  final String name;
  @override
  State<TableTile> createState() => _TableTileState();
}

class _TableTileState extends State<TableTile> {
  int guests = 0;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      title: Text('\${widget.name}: $guests'),
      trailing: IconButton(icon: const Icon(Icons.person_add), onPressed: () => setState(() => guests++)),
    );
  }
}
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB))),
      home: const CafePage(),
    ));

class CafePage extends StatefulWidget {
  const CafePage({super.key});
  @override
  State<CafePage> createState() => _CafePageState();
}

class _CafePageState extends State<CafePage> {
  static const names = ['Window', 'Terrace'];
  final guests = [0, 0];

  @override
  Widget build(BuildContext context) {
    final total = guests.fold(0, (sum, n) => sum + n);
    return Scaffold(
      appBar: AppBar(title: Text('Guests: $total')),
      body: Column(
        children: [
          for (final (i, name) in names.indexed)
            TableTile(name: name, guests: guests[i], onAdd: () => setState(() => guests[i]++)),
        ],
      ),
    );
  }
}

class TableTile extends StatelessWidget {
  const TableTile({super.key, required this.name, required this.guests, required this.onAdd});

  final String name;
  final int guests;
  final VoidCallback onAdd;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      title: Text('$name: $guests'),
      trailing: IconButton(icon: const Icon(Icons.person_add), onPressed: onAdd),
    );
  }
}
`,
      tests: fl`
check('the bar starts at Guests: 0', (t) async { expect(find.text('Guests: 0'), findsOneWidget); });
check('both tables count, and so does the bar', (t) async {
  final add = find.byIcon(Icons.person_add);
  await t.tap(add.at(0)); await t.tap(add.at(0)); await t.tap(add.at(1)); await t.pumpAndSettle();
  expect(find.text('Window: 2'), findsOneWidget);
  expect(find.text('Terrace: 1'), findsOneWidget);
  expect(find.text('Guests: 3'), findsOneWidget);
});
check('TableTile has no state of its own any more', (t) async {
  final tile = find.byWidgetPredicate((w) => w.runtimeType.toString() == 'TableTile');
  expect(tile, findsNWidgets(2));
  expect(t.widget(tile.first) is StatelessWidget, isTrue, reason: 'TableTile should be a StatelessWidget.');
});
`,
      hint: 'final VoidCallback onAdd; in TableTile, and onAdd: () => setState(() => guests[0]++) in the page. The total can be calculated in build.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'fl-state-x3', title: 'Where should it live?',
      instructions: '<p>Choose a place for each value.</p>',
      buckets: ['In the State of one widget', 'Lifted to a shared parent', 'Not stored, calculated'],
      items: [
        { text: 'Whether an information panel is folded open', bucket: 'In the State of one widget', why: 'Nobody else cares.' },
        { text: 'The chosen size, shown by the size buttons and used by the price', bucket: 'Lifted to a shared parent', why: 'Two widgets need it.' },
        { text: 'The total price of the order', bucket: 'Not stored, calculated', why: 'It follows from the amounts and the prices.' },
        { text: 'The position of a running animation', bucket: 'In the State of one widget', why: 'It belongs to that widget alone.' },
        { text: 'Whether the Order button is switched on (only when the basket is not empty)', bucket: 'Not stored, calculated', why: 'It follows from the basket.' },
        { text: 'The text of a filter field above a list', bucket: 'Lifted to a shared parent', why: 'The field changes it and the list uses it.' }
      ],
      hint: 'Can you work it out from other values? Then do not store it.'
    }
  ],
  quiz: [
    { q: 'What stays when the parent rebuilds?', options: ['The State object', 'The StatefulWidget object', 'Neither of them'], answer: 0, explain: 'The widget is replaced. The element at that place keeps the State.' },
    { q: 'You write count++ without setState. What happens?', options: ['The value changes, the screen does not', 'A compile error', 'The screen changes a second later'], answer: 0, explain: 'Nobody told Flutter that the description is out of date.' },
    { q: 'Where do you cancel a timer?', options: ['In dispose', 'In build', 'In initState'], answer: 0, explain: 'What you start in initState, you stop in dispose.' },
    { q: 'How does a child tell its parent something?', options: ['It calls a function that the parent passed in', 'It changes the field of the parent', 'It calls setState on the parent'], answer: 0, explain: 'Data down, events up.' },
    { q: 'You call setState three times in one tap. How many rebuilds?', options: ['One, before the next frame', 'Three', 'None'], answer: 0, explain: 'setState only marks the widget as out of date.' }
  ],
  project: {
    kind: 'flutter', id: 'fl-state-project', title: 'A tip calculator',
    instructions: fm`
Build a page that calculates a tip:

- A ‹Slider› for the bill, from 0 to 100, starting at 40, and the text ‹Bill: €40›.
- Three ‹ChoiceChip›s: ‹10%›, ‹15%› and ‹20%›. ‹15%› is chosen at the start.
- The text ‹Total: €46.00›, which follows both. The total is calculated, not stored.
- Show the bill as a whole number, and the total with two decimals.`,
    starter: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.green, surface: const Color(0xFFF3EADB))),
      home: const TipPage(),
    ));

class TipPage extends StatefulWidget {
  const TipPage({super.key});
  @override
  State<TipPage> createState() => _TipPageState();
}

class _TipPageState extends State<TipPage> {
  double bill = 40;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tip')),
      body: Column(
        children: [
          Text('Bill: €\${bill.round()}'),
        ],
      ),
    );
  }
}
`,
    solution: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.green, surface: const Color(0xFFF3EADB))),
      home: const TipPage(),
    ));

class TipPage extends StatefulWidget {
  const TipPage({super.key});
  @override
  State<TipPage> createState() => _TipPageState();
}

class _TipPageState extends State<TipPage> {
  double bill = 40;
  int percent = 15;

  double get total => bill.round() * (100 + percent) / 100;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tip')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          spacing: 16,
          children: [
            Text('Bill: €\${bill.round()}', style: Theme.of(context).textTheme.titleLarge),
            Slider(value: bill, max: 100, onChanged: (v) => setState(() => bill = v)),
            Row(
              mainAxisAlignment: .center,
              spacing: 8,
              children: [
                for (final p in [10, 15, 20])
                  ChoiceChip(label: Text('$p%'), selected: p == percent, onSelected: (_) => setState(() => percent = p)),
              ],
            ),
            Text('Total: €\${total.toStringAsFixed(2)}', style: Theme.of(context).textTheme.headlineMedium),
          ],
        ),
      ),
    );
  }
}
`,
    tests: fl`
bool chosen(WidgetTester t, String s) => t.widget<ChoiceChip>(find.widgetWithText(ChoiceChip, s)).selected;
check('it starts with 40, 15% and a total of 46.00', (t) async {
  expect(find.text('Bill: €40'), findsOneWidget);
  expect(chosen(t, '15%'), isTrue);
  expect(find.text('Total: €46.00'), findsOneWidget);
});
check('a tap on 10% changes the total', (t) async {
  await t.tap(find.text('10%')); await t.pumpAndSettle();
  expect(chosen(t, '10%'), isTrue); expect(chosen(t, '15%'), isFalse);
  expect(find.text('Total: €44.00'), findsOneWidget);
});
check('the slider changes the bill and the total', (t) async {
  await t.tap(find.text('20%')); await t.pumpAndSettle();
  t.widget<Slider>(find.byType(Slider)).onChanged!(100); await t.pumpAndSettle();
  expect(find.text('Bill: €100'), findsOneWidget);
  expect(find.text('Total: €120.00'), findsOneWidget);
});
`,
    hint: 'Two fields: bill and percent. A getter for the total. ChoiceChip has label, selected and onSelected.'
  }
});
